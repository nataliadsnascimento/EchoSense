import { useCallback, useEffect, useRef, useState } from 'react';

import {
    prepararLanterna,
    dispararAlertaCelular,
    desligarAlertasCelular
} from '../services/alertasCelular';

export function useAlertasFisicosMobile(
    habilitado: boolean,
    sinalAlertaFisico: number
) {
    const [ativo, setAtivo] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const ativoRef = useRef(false);
    const ocupadoRef = useRef(false);
    const versao = useRef(0);

    const ultimoAlerta = useRef(sinalAlertaFisico);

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

        if (!teste && !ativoRef.current) return;

        const atual = versao.current;

        ocupadoRef.current = true;
        setOcupado(true);

        try {

            const flashDisponivel =
                await prepararLanterna();

            if (atual !== versao.current) return;

            const vibracaoDisponivel =
                typeof navigator.vibrate === 'function';

            if (!flashDisponivel && !vibracaoDisponivel) {
                throw new Error(
                    'Flash e vibracao indisponiveis neste navegador.'
                );
            }

            if (teste) {
                ativoRef.current = true;
                setAtivo(true);
            }

            await dispararAlertaCelular();

            if (teste && atual === versao.current) {

                setMensagem(
                    flashDisponivel
                        ? 'Alertas automaticos ativados. A camera permanece preparada enquanto o recurso estiver ativo.'
                        : 'Vibracao ativada. Flash indisponivel.'
                );
            }

        } catch (erro) {

            if (atual === versao.current) {

                ativoRef.current = false;
                setAtivo(false);

                setMensagem(
                    erro instanceof Error
                        ? erro.message
                        : 'Falha no alerta fisico.'
                );

                await desligarAlertasCelular();
            }

        } finally {

            if (atual !== versao.current) {
                await desligarAlertasCelular();
            }

            ocupadoRef.current = false;
            setOcupado(false);
        }

    }, [habilitado]);

    useEffect(() => {

        if (ultimoAlerta.current === sinalAlertaFisico) return;

        ultimoAlerta.current = sinalAlertaFisico;

        if (ativoRef.current) {
            void executar(false);
        }

    }, [sinalAlertaFisico, executar]);

    const desativar = () => {

        versao.current++;
        ativoRef.current = false;

        setAtivo(false);
        setMensagem('Alertas fisicos desativados.');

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