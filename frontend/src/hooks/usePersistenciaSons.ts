import { useCallback, useEffect, useRef, useState } from 'react';

import { obterToken } from '../services/autenticacao';

import {
    obterOuCriarAmbiente
} from '../services/ambientes';

import {
    registrarEvento,
    listarEventos
} from '../services/eventosSonoros';

import {
    formatarLocalDateTimeParaDto,
    sincronizarItens
} from '../services/sincronizacao';

import type {
    SincronizacaoItemRequest
} from '../services/sincronizacao';

import type {
    EventoSonoroResponse
} from '../services/eventosSonoros';

import type {
    AmbienteResponse
} from '../services/ambientes';

import { traduzirSom } from '../services/sons';
import { consultarSonsAmbiente } from '../services/preferenciasSons';

const CHAVE_FILA_OFFLINE = '@echosense:fila_sincronizacao';
const INTERVALO_REGISTRO = 15000;

interface Monitoramento {
    ativo: boolean;

    resultados: {
        classe: string;
        pontuacao: number;
        indice: number;
    }[];
}

function gerarUuid(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

function lerFilaOffline(): SincronizacaoItemRequest[] {
    try {
        const bruto = localStorage.getItem(CHAVE_FILA_OFFLINE);
        if (!bruto) return [];
        const parsed = JSON.parse(bruto);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function salvarFilaOffline(fila: SincronizacaoItemRequest[]): void {
    try {
        localStorage.setItem(CHAVE_FILA_OFFLINE, JSON.stringify(fila));
    } catch {
        // Ignora erro de quota do storage
    }
}

function enfileirarRegistroOffline(registro: string, dataAlteracao: string): void {
    const fila = lerFilaOffline();
    fila.push({
        id: gerarUuid(),
        registro,
        dataAlteracao
    });
    salvarFilaOffline(fila);
}

export function usePersistenciaSons(
    monitoramento: Monitoramento,
    nomeAmbiente: string,
    tipoAmbiente: string,
    habilitado: boolean,
    confiancaMinima: number | null
) {
    const token = obterToken();

    const tipoNormalizado = tipoAmbiente.trim().toLowerCase();
    const nomeNormalizado = nomeAmbiente.trim();
    const chaveAmbiente = `${tipoNormalizado}:${nomeNormalizado}`;

    const [contexto, setContexto] = useState<{
        ambiente: AmbienteResponse;
        indicesSons: number[] | null;
        chave: string;
        token: string;
    } | null>(null);

    const [eventos, setEventos] =
        useState<EventoSonoroResponse[]>([]);

    const [itensPendentesSincronizacao, setItensPendentesSincronizacao] =
        useState<SincronizacaoItemRequest[]>(() => lerFilaOffline());

    const [erro, setErro] =
        useState<string | null>(null);

    const [carregando, setCarregando] =
        useState(false);

    const ultimosRegistros = useRef(
        new Map<string, {
            instante: number;
            confianca: number;
        }>()
    );

    const idsAlertaveis = useRef(new Set<number>());

    const [sinalAlertaFisico, setSinalAlertaFisico] =
        useState(0);

    const ultimosAlertasFisicos = useRef(
        new Map<string, number>()
    );

    const registrando = useRef(
        new Set<string>()
    );

    const sincronizarAgora = useCallback(async (): Promise<void> => {
        const tokenAtual = obterToken();
        const filaAtual = lerFilaOffline();

        setItensPendentesSincronizacao(filaAtual);

        if (!tokenAtual || filaAtual.length === 0) {
            return;
        }

        if (!navigator.onLine) {
            throw new Error('Sem conexão com a internet no momento.');
        }

        await sincronizarItens(filaAtual, tokenAtual);
        salvarFilaOffline([]);
        setItensPendentesSincronizacao([]);
    }, []);

    // Limpar informações ao mudar de sessão
    useEffect(() => {
        setEventos([]);
        setContexto(null);
        setErro(null);

        ultimosRegistros.current.clear();
        idsAlertaveis.current.clear();
        ultimosAlertasFisicos.current.clear();
        registrando.current.clear();
    }, [token]);

    // Recuperar ambiente, histórico e sincronizar fila pendente se houver
    useEffect(() => {
        let cancelado = false;

        setContexto(null);

        if (!habilitado || !token || !nomeNormalizado || !tipoNormalizado) {
            setCarregando(false);
            return;
        }

        async function carregar() {
            setCarregando(true);
            setErro(null);

            try {
                const filaPendente = lerFilaOffline();
                if (filaPendente.length > 0 && navigator.onLine) {
                    try {
                        await sincronizarItens(filaPendente, token!);
                        salvarFilaOffline([]);
                        if (!cancelado) {
                            setItensPendentesSincronizacao([]);
                        }
                    } catch {
                        // Mantém na fila para tentar novamente depois
                    }
                }

                const ambiente = await obterOuCriarAmbiente(
                    nomeNormalizado,
                    tipoNormalizado
                );

                if (cancelado || obterToken() !== token) return;

                const [historico, indicesSons] = await Promise.all([
                    listarEventos(),
                    consultarSonsAmbiente(ambiente.id, token!)
                ]);

                if (cancelado || obterToken() !== token) return;

                setEventos(historico);

                setContexto({
                    ambiente,
                    indicesSons,
                    chave: chaveAmbiente,
                    token: token!
                });
            } catch (exception) {
                if (!cancelado) {
                    setErro(
                        exception instanceof Error
                            ? exception.message
                            : 'Erro ao carregar ambiente.'
                    );
                }
            } finally {
                if (!cancelado) {
                    setCarregando(false);
                }
            }
        }

        void carregar();

        return () => {
            cancelado = true;
        };
    }, [
        habilitado,
        token,
        nomeNormalizado,
        tipoNormalizado,
        chaveAmbiente
    ]);

    // Registrar sons automaticamente
    useEffect(() => {
        if (
            !habilitado ||
            !token ||
            !contexto ||
            contexto.token !== token ||
            contexto.chave !== chaveAmbiente ||
            !monitoramento.ativo
        ) return;

        if (confiancaMinima === null) return;

        const resultados = [...monitoramento.resultados]
            .sort((a, b) => b.pontuacao - a.pontuacao);

        for (const resultado of resultados) {

            const classe = resultado.classe.trim().toLowerCase();

            if (classe === 'silence' || classe === 'noise') continue;

            const selecionado =
                contexto.indicesSons === null ||
                contexto.indicesSons.length === 0 ||
                contexto.indicesSons.includes(resultado.indice);

            const limiteHistorico = selecionado
                ? Math.min(60, confiancaMinima)
                : 60;

            if (
                !Number.isFinite(resultado.pontuacao) ||
                resultado.pontuacao < limiteHistorico / 100 ||
                resultado.pontuacao > 1
            ) continue;

            const confiancaAtual = resultado.pontuacao * 100;

            const elegivelParaAlerta =
                selecionado &&
                confiancaAtual >= confiancaMinima;

            const chave = `${contexto.ambiente.id}:${classe}`;
            const agora = Date.now();

            if (confiancaAtual >= confiancaMinima) {

                const ultimoAlerta =
                    ultimosAlertasFisicos.current.get(chave) ?? 0;

                if (agora - ultimoAlerta >= INTERVALO_REGISTRO) {

                    ultimosAlertasFisicos.current.set(chave, agora);

                    setSinalAlertaFisico(anterior => anterior + 1);
                }
            }

            const ultimoRegistro =
                ultimosRegistros.current.get(chave);

            const atingiuConfiancaAlerta =
                elegivelParaAlerta &&
                ultimoRegistro !== undefined &&
                ultimoRegistro.confianca < confiancaMinima;

            if (
                ultimoRegistro &&
                agora - ultimoRegistro.instante < INTERVALO_REGISTRO &&
                !atingiuConfiancaAlerta
            ) continue;

            if (registrando.current.has(chave)) continue;

            registrando.current.add(chave);

            const nomeSom = traduzirSom(resultado.classe);

            const confianca = Number(
                confiancaAtual.toFixed(2)
            );

            const dataHora =
                formatarLocalDateTimeParaDto(new Date());

            if (!navigator.onLine) {
                ultimosRegistros.current.set(chave, {
                    instante: Date.now(),
                    confianca: confiancaAtual
                });
                registrando.current.delete(chave);

                enfileirarRegistroOffline(
                    `EVENTO_SONORO:${nomeSom} (${confianca}%) em ${contexto.ambiente.nomeAmbiente}`,
                    dataHora
                );
                setItensPendentesSincronizacao(lerFilaOffline());
                continue;
            }

            registrarEvento(
                {
                    tipoSom: nomeSom,
                    nivelConfianca: confianca,
                    idAmbiente: contexto.ambiente.id,
                    dataHora
                },
                token
            )
                .then(evento => {
                    if (obterToken() !== token) return;

                    ultimosRegistros.current.set(chave, {
                        instante: Date.now(),
                        confianca: confiancaAtual
                    });

                    const eventoNormalizado: EventoSonoroResponse = {
                        ...evento,
                        ambiente: evento.ambiente?.id
                            ? evento.ambiente
                            : contexto.ambiente
                    };

                    if (elegivelParaAlerta) {
                        idsAlertaveis.current.add(eventoNormalizado.id);
                    }

                    setEventos(anteriores => [
                        eventoNormalizado,
                        ...anteriores.filter(
                            item => item.id !== eventoNormalizado.id
                        )
                    ]);

                    setErro(null);
                })
                .catch(exception => {

                    if (obterToken() !== token) return;

                    ultimosRegistros.current.set(chave, {
                        instante: Date.now(),
                        confianca: confiancaAtual
                    });

                    enfileirarRegistroOffline(
                        `EVENTO_SONORO:${nomeSom} (${confianca}%) em ${contexto.ambiente.nomeAmbiente}`,
                        dataHora
                    );

                    setItensPendentesSincronizacao(
                        lerFilaOffline()
                    );

                    setErro(
                        exception instanceof Error
                            ? exception.message
                            : 'Erro ao salvar deteccao.'
                    );
                })
                .finally(() => {
                    if (obterToken() === token) {
                        registrando.current.delete(chave);
                    }
                });
        }
    }, [
        habilitado,
        contexto,
        token,
        chaveAmbiente,
        monitoramento.ativo,
        monitoramento.resultados,
        confiancaMinima
    ]);

    return {
        eventos,
        idsAlertaveis: idsAlertaveis.current,
        sinalAlertaFisico,
        ambiente: contexto?.ambiente ?? null,
        pendentesSincronizacao: itensPendentesSincronizacao.length,
        itensPendentesSincronizacao,
        sincronizarAgora,
        carregando,
        erro
    };
}