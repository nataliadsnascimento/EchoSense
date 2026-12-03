import { requisicaoApi } from './api';
import { obterToken } from './autenticacao';

export interface ConfiguracaoDeteccao {
    confiancaMinima: number;
}

export async function consultarConfiguracao():
    Promise<ConfiguracaoDeteccao> {

    const token = obterToken();

    if (!token) {
        throw new Error(
            'Usuário não autenticado.'
        );
    }

    return requisicaoApi<ConfiguracaoDeteccao>(
        '/api/configuracoes/deteccao',
        {
            method: 'GET'
        },
        token
    );
}

export async function atualizarConfiancaMinima(
    confiancaMinima: number
): Promise<ConfiguracaoDeteccao> {

    const token = obterToken();

    if (!token) {
        throw new Error(
            'Usuário não autenticado.'
        );
    }

    if (
        ![50, 60, 70, 80, 90].includes(
            confiancaMinima
        )
    ) {

        throw new Error(
            'Confiança mínima inválida.'
        );
    }

    return requisicaoApi<ConfiguracaoDeteccao>(
        '/api/configuracoes/deteccao',
        {
            method: 'PATCH',

            body: JSON.stringify({
                confiancaMinima
            })
        },
        token
    );
}