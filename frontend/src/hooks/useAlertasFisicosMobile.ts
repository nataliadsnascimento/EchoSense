import { useCallback, useEffect, useRef, useState } from 'react';

import {
    prepararLanterna,
    dispararAlertaCelular,
    desligarAlertasCelular
} from '../services/alertasCelular';

export function useAlertasFisicosMobile(
    habilitado: boolean,
    alertaId?: number
) {

    const [ativo, setAtivo] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const ativoRef = useRef(false);
    const ocupadoRef = useRef(false);
    const versao = useRef(0);
    const ultimoAlerta = useRef<number | undefined>(undefined);

    useEffect(() => {

        if (!habilitado) {
            ativoRef.current = false;
            setAtivo(false);
            setMensagem('');
        }

        return () => {
            versao.current++;
            ativoRef.current = false;
            void desligarAlertasCelular();
        };

    }, [habilitado]);

    const executar = useCallback(async (teste: boolean) => {

        if (!habilitado || ocupadoRef.current) return;

        const atual = versao.current;

        ocupadoRef.current = true;
        setOcupado(true);

        try {

            if (!window.isSecureContext) {
                throw new Error('A câmera precisa de uma conexão segura.');
            }

            const disponivel = await prepararLanterna();

            if (atual !== versao.current) return;

            if (!disponivel) {
                throw new Error(
                    'Flash indisponível. Verifique a câmera, as permissões e o navegador.'
                );
            }

            if (teste) {
                ativoRef.current = true;
                setAtivo(true);
            }

            await dispararAlertaCelular();

            if (teste && atual === versao.current) {
                setMensagem(
                    'Teste solicitado. Confira se o flash acendeu e o celular vibrou.'
                );
            }

        } catch (e) {

            if (atual === versao.current) {

                ativoRef.current = false;
                setAtivo(false);

                setMensagem(
                    e instanceof Error
                        ? e.message
                        : 'Não foi possível acionar o flash.'
                );
            }

        } finally {

            await desligarAlertasCelular();

            ocupadoRef.current = false;
            setOcupado(false);
        }

    }, [habilitado]);

    useEffect(() => {

        if (
            alertaId === undefined ||
            ultimoAlerta.current === alertaId
        ) return;

        ultimoAlerta.current = alertaId;

        if (ativoRef.current) {
            void executar(false);
        }

    }, [alertaId, executar]);

    const desativar = () => {

        versao.current++;

        ativoRef.current = false;

        setAtivo(false);
        setMensagem('Alertas físicos desativados.');

        void desligarAlertasCelular();
    };

    return {
        ativo,
        ocupado,
        mensagem,
        testar: () => executar(true),
        desativar
    };
}