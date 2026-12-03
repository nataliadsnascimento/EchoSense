import { useEffect, useRef, useState } from 'react';

import { obterToken } from '../services/autenticacao';

import {
    consultarConfiguracao,
    atualizarConfiancaMinima
} from '../services/configuracoes';

export function useConfiguracaoDeteccao() {

    const token = obterToken();

    const [configuracao, setConfiguracao] = useState<{
        token: string;
        confiancaMinima: number;
    } | null>(null);

    const [erro, setErro] =
        useState<string | null>(null);

    const [salvando, setSalvando] =
        useState(false);

    const operacao = useRef<string | null>(null);

    // Recuperar configuração ao entrar na conta

    useEffect(() => {

        let cancelado = false;

        setConfiguracao(null);
        setErro(null);
        setSalvando(false);

        operacao.current = null;

        if (!token) return;

        consultarConfiguracao()
            .then(dados => {

                if (
                    cancelado ||
                    obterToken() !== token
                ) return;

                setConfiguracao({
                    token,
                    confiancaMinima: dados.confiancaMinima
                });
            })

            .catch(exception => {

                if (cancelado) return;

                setErro(
                    exception instanceof Error
                        ? exception.message
                        : 'Erro ao carregar configurações.'
                );
            });

        return () => {
            cancelado = true;
        };

    }, [token]);

    // Atualizar configuração no banco

    async function alterarConfianca(valor: number) {

        if (
            !token ||
            configuracao?.token !== token ||
            operacao.current === token
        ) return;

        operacao.current = token;

        setSalvando(true);
        setErro(null);

        try {

            const dados =
                await atualizarConfiancaMinima(valor);

            if (obterToken() !== token) return;

            setConfiguracao({
                token,
                confiancaMinima: dados.confiancaMinima
            });

        } catch (exception) {

            if (obterToken() !== token) return;

            setErro(
                exception instanceof Error
                    ? exception.message
                    : 'Erro ao salvar configuração.'
            );

        } finally {

            if (operacao.current === token) {
                operacao.current = null;
            }

            if (obterToken() === token) {
                setSalvando(false);
            }
        }
    }

    return {
        confiancaMinima:
            token && configuracao?.token === token
                ? configuracao.confiancaMinima
                : null,

        alterarConfianca,
        salvando,
        erro
    };
}