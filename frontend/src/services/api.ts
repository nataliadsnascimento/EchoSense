const API_URL = (
    import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '');

let onUnauthorizedCallback: (() => void) | null = null;
let tokenProvider: (() => string | null) | null = null;

export function configurarCallbackNaoAutorizado(cb: (() => void) | null): void {
    onUnauthorizedCallback = cb;
}

export function configurarProvedorToken(provider: (() => string | null) | null): void {
    tokenProvider = provider;
}

export async function requisicaoApi<T>(
    endpoint: string,
    opcoes: RequestInit = {},
    token?: string
): Promise<T> {
    const headers = new Headers(opcoes.headers);

    headers.set('Accept', 'application/json');

    if (opcoes.body && !(opcoes.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const tokenEfetivo = token ?? tokenProvider?.() ?? undefined;

    if (tokenEfetivo) {
        headers.set('Authorization', `Bearer ${tokenEfetivo}`);
    }

    const resposta = await fetch(
        `${API_URL}${endpoint}`,
        {
            ...opcoes,
            headers
        }
    );

    if (resposta.status === 401) {
        if (tokenEfetivo && onUnauthorizedCallback) {
            onUnauthorizedCallback();
        }
        throw new Error('Credenciais inválidas ou sessão expirada.');
    }

    if (resposta.status === 403) {
        throw new Error('Acesso não autorizado.');
    }

    if (!resposta.ok) {
        const mensagem = await resposta.text();

        if (mensagem.includes('E-mail já cadastrado')) {
            throw new Error('Este e-mail já está cadastrado.');
        }

        throw new Error(
            `Erro na comunicação com o servidor: ${resposta.status}`
        );
    }

    const conteudo = await resposta.text();

    if (!conteudo.trim()) {
        return undefined as T;
    }

    try {
        return JSON.parse(conteudo) as T;
    } catch {
        return conteudo as T;
    }
}