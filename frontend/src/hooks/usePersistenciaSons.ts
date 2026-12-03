import { useEffect, useRef, useState } from 'react';

import { obterToken } from '../services/autenticacao';

import {
    obterOuCriarAmbiente
} from '../services/ambientes';

import {
    registrarEvento,
    listarEventos
} from '../services/eventosSonoros';

import type {
    EventoSonoroResponse
} from '../services/eventosSonoros';

import type {
    AmbienteResponse
} from '../services/ambientes';

import { traduzirSom } from '../services/sons';
import { consultarSonsAmbiente } from '../services/preferenciasSons';

interface Monitoramento {
    ativo: boolean;

    resultados: {
        classe: string;
        pontuacao: number;
        indice: number;
    }[];
}

// Configurações iniciais de persistência


const INTERVALO_REGISTRO = 15000;

export function usePersistenciaSons(
    monitoramento: Monitoramento,
    nomeAmbiente: string,
    tipoAmbiente: string,
    habilitado: boolean,
    confiancaMinima: number | null
) {

    const token = obterToken();

    const chaveAmbiente =
        `${tipoAmbiente}:${nomeAmbiente}`;

    const [contexto, setContexto] = useState<{
        ambiente: AmbienteResponse;
        indicesSons: number[] | null;
        chave: string;
        token: string;
    } | null>(null);

    const [eventos, setEventos] =
        useState<EventoSonoroResponse[]>([]);

    const [erro, setErro] =
        useState<string | null>(null);

    const [carregando, setCarregando] =
        useState(false);

    const ultimosRegistros = useRef(
        new Map<string, number>()
    );

    const registrando = useRef(
        new Set<string>()
    );

    // Limpar informações ao mudar de sessão

    useEffect(() => {

        setEventos([]);
        setContexto(null);
        setErro(null);

        ultimosRegistros.current.clear();
        registrando.current.clear();

    }, [token]);

    // Recuperar ambiente e histórico

    useEffect(() => {

        let cancelado = false;

        setContexto(null);

        if (!habilitado || !token) {

            setCarregando(false);

            return;
        }

        async function carregar() {

            setCarregando(true);
            setErro(null);

            try {

                const ambiente =
                    await obterOuCriarAmbiente(
                        nomeAmbiente,
                        tipoAmbiente
                    );

                if (
                    cancelado ||
                    obterToken() !== token
                ) return;

                const [historico, indicesSons] = await Promise.all([
                    listarEventos(),
                    consultarSonsAmbiente(ambiente.id, token!)
                ]);

                if (
                    cancelado ||
                    obterToken() !== token
                ) return;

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
        nomeAmbiente,
        tipoAmbiente,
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

        const melhorResultado =
            [...monitoramento.resultados].filter(resultado =>
                contexto.indicesSons === null ||
                contexto.indicesSons.includes(resultado.indice)
            )
                .sort(
                    (a, b) =>
                        b.pontuacao - a.pontuacao
                )[0];

        if (!melhorResultado) return;

        if (
            !Number.isFinite(
                melhorResultado.pontuacao
            ) ||
            confiancaMinima === null ||
            melhorResultado.pontuacao <
                confiancaMinima / 100 ||
            melhorResultado.pontuacao > 1
        ) return;

        const classe =
            melhorResultado.classe
                .trim()
                .toLowerCase();

        // Ignorar silêncio e ruídos genéricos

        if (
            classe === 'silence' ||
            classe === 'noise'
        ) return;

        const chave =
            `${contexto.ambiente.id}:${classe}`;

        const agora = Date.now();

        const ultimoRegistro =
            ultimosRegistros.current.get(chave) || 0;

        // Reduzir registros repetidos

        if (
            agora - ultimoRegistro <
            INTERVALO_REGISTRO
        ) return;

        if (
            registrando.current.has(chave)
        ) return;

        registrando.current.add(chave);

        const nomeSom =
            traduzirSom(melhorResultado.classe);

        const confianca = Number(
            (
                melhorResultado.pontuacao * 100
            ).toFixed(2)
        );

        // Data e hora local da detecção

        const dataAtual = new Date();

        const dataHora = new Date(
            dataAtual.getTime() -
            dataAtual.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 19);

        // Enviar evento ao backend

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

                if (
                    obterToken() !== token
                ) return;

                ultimosRegistros.current.set(
                    chave,
                    Date.now()
                );

                setEventos(anteriores => [

                    evento,

                    ...anteriores.filter(
                        item => item.id !== evento.id
                    )
                ]);

                setErro(null);
            })

            .catch(exception => {

                if (
                    obterToken() !== token
                ) return;

                // Evitar tentativas excessivas

                ultimosRegistros.current.set(
                    chave,
                    Date.now()
                );

                setErro(
                    exception instanceof Error
                        ? exception.message
                        : 'Erro ao salvar detecção.'
                );
            })

            .finally(() => {

                if (obterToken() === token) {
                    registrando.current.delete(chave);
                }
            });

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
        ambiente: contexto?.ambiente ?? null,
        carregando,
        erro
    };
}