import { requisicaoApi } from './api';
import { obterToken } from './autenticacao';

export interface SincronizacaoItemRequest {
    id: string;
    registro: string;
    dataAlteracao: string;
}

export function formatarLocalDateTimeParaDto(data: Date = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}` +
        `T${pad(data.getHours())}:${pad(data.getMinutes())}:${pad(data.getSeconds())}`;
}

export async function sincronizarItens(
    itens: SincronizacaoItemRequest[],
    token?: string
): Promise<string> {
    const authToken = token ?? obterToken();

    if (!authToken || !authToken.trim()) {
        throw new Error('Usuário não autenticado.');
    }

    if (!Array.isArray(itens) || itens.length === 0) {
        throw new Error('Nenhum item para sincronizar.');
    }

    return requisicaoApi<string>(
        '/api/sincronizacao',
        {
            method: 'POST',
            body: JSON.stringify(itens)
        },
        authToken
    );
}