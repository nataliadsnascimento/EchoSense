import { configurarCallbackNaoAutorizado, requisicaoApi, configurarProvedorToken } from './api';

const STORAGE_TOKEN_KEY = '@echosense:token';
const STORAGE_USER_KEY = '@echosense:usuario';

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

interface DadosAtualizacaoUsuario {
    nome: string;
    sobrenome: string;
    email: string;
    senha?: string;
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

function lerUsuarioSalvo(): UsuarioAutenticado | null {
    try {
        const bruto = localStorage.getItem(STORAGE_USER_KEY);
        if (!bruto) return null;
        const parsed = JSON.parse(bruto) as UsuarioAutenticado;
        return parsed && typeof parsed.id === 'number' ? parsed : null;
    } catch {
        return null;
    }
}

let tokenSessao: string | null = localStorage.getItem(STORAGE_TOKEN_KEY);
let usuarioSessao: UsuarioAutenticado | null = lerUsuarioSalvo();

configurarCallbackNaoAutorizado(() => {
    encerrarSessao();
});
configurarProvedorToken(() => tokenSessao);

async function finalizarSessaoComToken(token: string): Promise<UsuarioAutenticado> {
    if (typeof token !== 'string' || !token.trim()) {
        throw new Error('O servidor não retornou um token válido.');
    }

    const usuario = await requisicaoApi<UsuarioAutenticado>(
        '/api/usuarios/me',
        {
            method: 'GET'
        },
        token
    );

    if (!usuario || !Number.isInteger(usuario.id)) {
        throw new Error('Não foi possível recuperar os dados do usuário.');
    }

    tokenSessao = token;
    usuarioSessao = usuario;
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuario));

    return usuario;
}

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

    await finalizarSessaoComToken(resposta?.token);
    return resposta.token;
}

export async function realizarLoginComGoogle(
    credential: string
): Promise<UsuarioAutenticado> {
    if (!credential || !credential.trim()) {
        throw new Error('Credencial do Google não recebida.');
    }

    encerrarSessao();

    const resposta = await requisicaoApi<DadosTokenJWT>(
        '/auth/google',
        {
            method: 'POST',
            body: JSON.stringify({ credential })
        }
    );

    return finalizarSessaoComToken(resposta?.token);
}

export async function redefinirSenha(
    email: string,
    novaSenha: string
): Promise<void> {
    try {
        await requisicaoApi<void>(
            '/auth/redefinir-senha',
            {
                method: 'POST',
                body: JSON.stringify({ email: email.trim(), novaSenha })
            }
        );
    } catch (error) {
        if (error instanceof Error && error.message.includes('404')) {
            throw new Error('Nenhuma conta encontrada com este e-mail.');
        }
        throw error;
    }
}

export async function atualizarDadosUsuario(
    id: number,
    dados: DadosAtualizacaoUsuario
): Promise<UsuarioAutenticado> {
    const payload: Record<string, string> = {
        nome: dados.nome.trim(),
        sobrenome: dados.sobrenome.trim(),
        email: dados.email.trim()
    };

    if (!tokenSessao) {
        throw new Error('Sessão expirada. Faça login novamente.');
    }

    const atualizado = await requisicaoApi<UsuarioAutenticado>(
        `/api/usuarios/${id}`,
        {
            method: 'PUT',
            body: JSON.stringify(payload)
        },
        tokenSessao
    );

    const usuarioNormalizado: UsuarioAutenticado = {
        id: atualizado?.id ?? id,
        nome: atualizado?.nome ?? payload.nome,
        sobrenome: atualizado?.sobrenome ?? payload.sobrenome,
        email: atualizado?.email ?? payload.email
    };

    usuarioSessao = usuarioNormalizado;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioNormalizado));

    return usuarioNormalizado;
}

export function obterToken(): string | null {
    return tokenSessao;
}

export function obterUsuario(): UsuarioAutenticado | null {
    return usuarioSessao;
}

export function obterNomeCompleto(): string {
    if (!usuarioSessao) {
        return '';
    }

    return [
        usuarioSessao.nome,
        usuarioSessao.sobrenome
    ].filter(Boolean).join(' ');
}

export function estaAutenticado(): boolean {
    return Boolean(tokenSessao && usuarioSessao);
}

export function encerrarSessao(): void {
    tokenSessao = null;
    usuarioSessao = null;
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
}