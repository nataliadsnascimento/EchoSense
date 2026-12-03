import { requisicaoApi } from './api';
import { obterToken } from './autenticacao';

export type TipoAmbiente =
    'casa' | 'trabalho' | 'rua' | 'outro';

export interface OpcaoSom {
    key: string;
    label: string;
    indices: number[];
    padrao: boolean;
}

export const recomendacoesPorAmbiente:
    Record<TipoAmbiente, OpcaoSom[]> = {

    trabalho: [
        {
            key: 'alarme',
            label: 'Alarme de incêndio',
            indices: [393, 394],
            padrao: true
        },
        {
            key: 'telefone',
            label: 'Telefone tocando',
            indices: [384, 385],
            padrao: true
        },
        {
            key: 'impressora',
            label: 'Som de impressora',
            indices: [409],
            padrao: true
        },
        {
            key: 'mensagem',
            label: 'Bipes eletrônicos',
            indices: [475, 476, 477],
            padrao: false
        },
        {
            key: 'teclado',
            label: 'Digitação no teclado',
            indices: [378, 380],
            padrao: false
        }
    ],

    casa: [
        {
            key: 'campainha',
            label: 'Campainha da porta',
            indices: [349, 350],
            padrao: true
        },
        {
            key: 'bebe',
            label: 'Choro de bebê',
            indices: [20],
            padrao: true
        },
        {
            key: 'panela',
            label: 'Vapor ou fervura',
            indices: [290, 450],
            padrao: true
        },
        {
            key: 'microondas',
            label: 'Som do micro-ondas',
            indices: [362],
            padrao: false
        },
        {
            key: 'pet',
            label: 'Latido ou miado de pet',
            indices: [69, 70, 76, 78],
            padrao: false
        }
    ],

    rua: [
        {
            key: 'buzina',
            label: 'Buzina de veículo',
            indices: [302, 303, 312],
            padrao: true
        },
        {
            key: 'sirene',
            label: 'Sirene de emergência',
            indices: [317, 318, 319, 390, 391],
            padrao: true
        },
        {
            key: 'bicicleta',
            label: 'Campainha de bicicleta',
            indices: [198],
            padrao: false
        },
        {
            key: 'pedestre',
            label: 'Bipes de marcha à ré',
            indices: [313],
            padrao: false
        }
    ],

    outro: [
        {
            key: 'geral1',
            label: 'Alarmes e bipes',
            indices: [382, 389, 390, 392, 393, 394, 475],
            padrao: true
        },
        {
            key: 'geral2',
            label: 'Voz ou fala',
            indices: [0, 1, 2, 3],
            padrao: true
        },
        {
            key: 'geral3',
            label: 'Batidas e impactos',
            indices: [352, 353, 454, 455, 460, 463],
            padrao: false
        }
    ]
};

interface PreferenciasResponse {
    indices: number[] | null;
}

export async function consultarSonsAmbiente(
    id: number,
    token?: string
): Promise<number[] | null> {
    const authToken = token ?? obterToken();

    if (!authToken) {
        throw new Error('Usuário não autenticado.');
    }

    const resposta = await requisicaoApi<PreferenciasResponse>(
        `/api/ambientes/${id}/sons`,
        { method: 'GET' },
        authToken
    );

    return resposta.indices ?? null;
}

export async function salvarSonsAmbiente(
    id: number,
    indices: number[],
    token?: string
): Promise<void> {
    const authToken = token ?? obterToken();

    if (!authToken) {
        throw new Error('Usuário não autenticado.');
    }

    await requisicaoApi<PreferenciasResponse>(
        `/api/ambientes/${id}/sons`,
        {
            method: 'PATCH',
            body: JSON.stringify({ indices })
        },
        authToken
    );
}