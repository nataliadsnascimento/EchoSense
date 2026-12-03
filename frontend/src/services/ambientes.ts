import { requisicaoApi } from './api';
import { obterToken, obterUsuario } from './autenticacao';

export interface AmbienteResponse {
    id: number;
    nomeAmbiente: string;
    tipoAmbiente: string;
    idUsuario?: number | null;
    idConfiguracao?: number | null;
    padrao?: boolean;
}

export interface AmbienteRequest {
    nomeAmbiente: string;
    tipoAmbiente: string;
    idUsuario?: number;
    idConfiguracao?: number;
}

// Listar ambientes cadastrados
export async function listarAmbientes(): Promise<AmbienteResponse[]> {
    const usuario = obterUsuario();
    const token = obterToken();

    if (!usuario || !token) {
        throw new Error('Usuário não autenticado.');
    }

    return requisicaoApi<AmbienteResponse[]>(
        `/api/ambientes/usuario/${usuario.id}`,
        {
            method: 'GET'
        },
        token
    );
}

// Criar ambiente
export async function criarAmbiente(
    dados: AmbienteRequest
): Promise<AmbienteResponse> {
    const usuario = obterUsuario();
    const token = obterToken();

    if (!usuario || !token) {
        throw new Error('Usuário não autenticado.');
    }

    const nome = dados.nomeAmbiente.trim();

    if (!nome) {
        throw new Error('Informe o nome do ambiente.');
    }

    const idUsuario = dados.idUsuario ?? usuario.id;
    const idConfiguracao = dados.idConfiguracao ?? 1;

    return requisicaoApi<AmbienteResponse>(
        '/api/ambientes',
        {
            method: 'POST',
            body: JSON.stringify({
                nomeAmbiente: nome,
                tipoAmbiente: dados.tipoAmbiente.trim().toLowerCase(),
                idUsuario,
                idConfiguracao
            })
        },
        token
    );
}

// Recuperar ambiente próprio do usuário ou cadastrar
export async function obterOuCriarAmbiente(
    nome: string,
    tipo: string,
    idConfiguracao?: number
): Promise<AmbienteResponse> {
    const usuario = obterUsuario();

    if (!usuario) {
        throw new Error('Usuário não autenticado.');
    }

    const ambientes = await listarAmbientes();

    const existenteDoUsuario = ambientes.find(
        (ambiente) =>
            !ambiente.padrao &&
            typeof ambiente.idUsuario === 'number' &&
            ambiente.idUsuario === usuario.id &&
            ambiente.nomeAmbiente.toLowerCase() === nome.trim().toLowerCase() &&
            ambiente.tipoAmbiente.toLowerCase() === tipo.trim().toLowerCase()
    );

    if (existenteDoUsuario) {
        return existenteDoUsuario;
    }

    return criarAmbiente({
        nomeAmbiente: nome,
        tipoAmbiente: tipo,
        idConfiguracao
    });
}