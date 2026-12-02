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
    token: string;
}

export interface UsuarioAutenticado {
    id: number;
    nome: string;
    sobrenome: string;
    email: string;
}

let tokenSessao: string | null = null;

let usuarioSessao: UsuarioAutenticado | null = null;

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

// Login e recuperação dos dados do usuário

export async function realizarLogin(
    dados: DadosLogin
): Promise<string> {

    encerrarSessao();

    const resposta = await requisicaoApi<DadosTokenJWT>(
        '/auth/login',
        {
            method: 'POST',
            body: JSON.stringify(dados)
        }
    );

    const token = resposta?.token;

    if (typeof token !== 'string' || !token.trim()) {
        throw new Error(
            'O servidor não retornou um token válido.'
        );
    }

    const usuario = await requisicaoApi<UsuarioAutenticado>(
        '/api/usuarios/me',
        {
            method: 'GET'
        },
        token
    );

    if (!usuario || !Number.isInteger(usuario.id)) {
        throw new Error(
            'Não foi possível recuperar os dados do usuário.'
        );
    }

    tokenSessao = token;
    usuarioSessao = usuario;

    return token;
}

// Recuperar token

export function obterToken(): string | null {
    return tokenSessao;
}

// Recuperar usuário autenticado

export function obterUsuario(): UsuarioAutenticado | null {
    return usuarioSessao;
}

// Recuperar nome completo

export function obterNomeCompleto(): string {

    if (!usuarioSessao) {
        return '';
    }

    return [
        usuarioSessao.nome,
        usuarioSessao.sobrenome
    ].filter(Boolean).join(' ');
}

// Verificar autenticação

export function estaAutenticado(): boolean {
    return Boolean(tokenSessao && usuarioSessao);
}

// Logout

export function encerrarSessao(): void {
    tokenSessao = null;
    usuarioSessao = null;
}