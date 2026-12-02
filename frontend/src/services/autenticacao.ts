import { requisicaoApi } from './api';

interface DadosLogin {
    email: string;
    senha: string;
}

interface DadosCadastro {
    nome: string;
    sobrenome: string;
    email: string;
    senha: string;
}

interface DadosTokenJWT {
    token?: string;
    tokenJWT?: string;
}

let tokenSessao: string | null = null;

// Cadastro de usuário

export async function cadastrarUsuario(
    dados: DadosCadastro
): Promise<void> {

    await requisicaoApi<void>(
        '/auth/register',
        {
            method: 'POST',
            body: JSON.stringify(dados)
        }
    );
}

// Login

export async function realizarLogin(
    dados: DadosLogin
): Promise<string> {

    tokenSessao = null;

    const resposta = await requisicaoApi<DadosTokenJWT>(
        '/auth/login',
        {
            method: 'POST',
            body: JSON.stringify(dados)
        }
    );

    const token = resposta.token ?? resposta.tokenJWT;

    if (typeof token !== 'string' || !token.trim()) {
        throw new Error(
            'O servidor não retornou um token válido.'
        );
    }

    tokenSessao = token;

    return token;
}

// Recuperar token

export function obterToken(): string | null {
    return tokenSessao;
}

// Verificar autenticação

export function estaAutenticado(): boolean {
    return Boolean(tokenSessao);
}

// Logout

export function encerrarSessao(): void {
    tokenSessao = null;
}