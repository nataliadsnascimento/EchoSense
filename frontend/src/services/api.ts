const API_URL = (
    import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '');

export async function requisicaoApi<T>(
    endpoint: string,
    opcoes: RequestInit = {},
    token?: string
): Promise<T> {

    const headers = new Headers(opcoes.headers);

    headers.set('Accept', 'application/json');

    if (opcoes.body) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const resposta = await fetch(
        `${API_URL}${endpoint}`,
        {
            ...opcoes,
            headers
        }
    );

    if (resposta.status === 401) {
        throw new Error(
            'Credenciais inválidas ou sessão expirada.'
        );
    }

    if (resposta.status === 403) {
        throw new Error('Acesso não autorizado.');
    }

    if (!resposta.ok) {

        const mensagem = await resposta.text();

        if (mensagem.includes('E-mail já cadastrado')) {
            throw new Error(
                'Este e-mail já está cadastrado.'
            );
        }

        throw new Error(
            `Erro na comunicação com o servidor: ${resposta.status}`
        );
    }

    const conteudo = await resposta.text();

    if (!conteudo.trim()) {
        return undefined as T;
    }

    return JSON.parse(conteudo) as T;
}