import { requisicaoApi } from './api';
import { obterToken } from './autenticacao';

export interface EventoSonoroRequest {
    tipoSom: string;
    nivelConfianca: number;
    idAmbiente: number;
    dataHora?: string;
}

export interface EventoSonoroResponse {
    id: number;
    confianca: number;
    dataHora: string;
    status: string;
    feedback: string;

    tipoSom: {
        nomeSom: string;
    };

    ambiente: {
        id: number;
        nomeAmbiente: string;
        tipoAmbiente: string;
    };
}

export async function registrarEvento(
    evento: EventoSonoroRequest,
    token?: string
): Promise<EventoSonoroResponse> {
    const authToken = token ?? obterToken();

    if (!authToken || !authToken.trim()) {
        throw new Error('É necessário realizar o login.');
    }

    if (!Number.isInteger(evento.idAmbiente) || evento.idAmbiente <= 0) {
        throw new Error('Ambiente inválido.');
    }

    if (!evento.tipoSom.trim()) {
        throw new Error('Tipo de som inválido.');
    }

    if (
        !Number.isFinite(evento.nivelConfianca) ||
        evento.nivelConfianca < 0 ||
        evento.nivelConfianca > 100
    ) {
        throw new Error('Nível de confiança inválido.');
    }

    return requisicaoApi<EventoSonoroResponse>(
        '/api/eventos',
        {
            method: 'POST',
            body: JSON.stringify(evento)
        },
        authToken
    );
}

export async function listarEventos(): Promise<EventoSonoroResponse[]> {
    const token = obterToken();

    if (!token) {
        throw new Error('Usuário não autenticado.');
    }

    return requisicaoApi<EventoSonoroResponse[]>(
        '/api/eventos',
        {
            method: 'GET'
        },
        token
    );
}

export async function enviarFeedbackEvento(
    id: number,
    feedback: string
): Promise<void> {
    const token = obterToken();

    if (!token) {
        throw new Error('Usuário não autenticado.');
    }

    await requisicaoApi<string>(
        `/api/eventos/${id}/feedback?feedback=${encodeURIComponent(feedback)}`,
        {
            method: 'PUT'
        },
        token
    );
}

export async function excluirEvento(id: number): Promise<void> {
    const token = obterToken();

    if (!token) {
        throw new Error('Usuário não autenticado.');
    }

    await requisicaoApi<void>(
        `/api/eventos/${id}`,
        {
            method: 'DELETE'
        },
        token
    );
}