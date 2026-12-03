import { useState } from 'react';
import type { FormEvent } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import logoIcon from '../../assets/som.png';
import {
    realizarLogin,
    realizarLoginComGoogle,
    redefinirSenha
} from '../../services/autenticacao';

interface Props {
    onLoginSuccess: () => void;
    onGoToSignup: () => void;
}

export function Login({ onLoginSuccess, onGoToSignup }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState('');

    // Estados do modal de redefinição de senha
    const [modalRecuperacaoAberto, setModalRecuperacaoAberto] = useState(false);
    const [emailRecuperacao, setEmailRecuperacao] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
    const [redefinindo, setRedefinindo] = useState(false);
    const [erroRecuperacao, setErroRecuperacao] = useState('');
    const [sucessoRecuperacao, setSucessoRecuperacao] = useState('');

    async function entrar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvando) return;
        const dados = new FormData(e.currentTarget);
        setSalvando(true);
        setErro('');
        try {
            await realizarLogin({
                email: String(dados.get('email') || '').trim(),
                senha: String(dados.get('senha') || '')
            });
            onLoginSuccess();
        } catch (err) {
            setErro(err instanceof Error ? err.message : 'Não foi possível entrar.');
        } finally {
            setSalvando(false);
        }
    }

    async function handleGoogleSuccess(credential?: string) {
        if (salvando) return;
        if (!credential) {
            setErro('Não foi possível obter a credencial do Google.');
            return;
        }

        setSalvando(true);
        setErro('');
        try {
            await realizarLoginComGoogle(credential);
            onLoginSuccess();
        } catch (err) {
            setErro(err instanceof Error ? err.message : 'Falha ao entrar com o Google.');
        } finally {
            setSalvando(false);
        }
    }

    function abrirModalRecuperacao() {
        setNovaSenha('');
        setConfirmarNovaSenha('');
        setErroRecuperacao('');
        setSucessoRecuperacao('');
        setModalRecuperacaoAberto(true);
    }

    async function handleRedefinirSenha(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (redefinindo) return;

        setErroRecuperacao('');
        setSucessoRecuperacao('');

        if (!emailRecuperacao.trim()) {
            setErroRecuperacao('Informe o e-mail da sua conta.');
            return;
        }

        if (novaSenha.length < 6) {
            setErroRecuperacao('A nova senha deve ter no mínimo 6 caracteres.');
            return;
        }

        if (novaSenha !== confirmarNovaSenha) {
            setErroRecuperacao('As senhas não coincidem.');
            return;
        }

        setRedefinindo(true);

        try {
            await redefinirSenha(emailRecuperacao.trim(), novaSenha);
            setSucessoRecuperacao('Senha redefinida com sucesso! Volte para entrar.');
        } catch (err) {
            setErroRecuperacao(
                err instanceof Error ? err.message : 'Não foi possível redefinir a senha.'
            );
        } finally {
            setRedefinindo(false);
        }
    }

    return (
        <div className="h-full bg-white flex flex-col justify-between p-6 font-sans overflow-y-auto relative">
            {/* Topo / Voltar ou Logo */}
            <div className="flex justify-between items-center mb-4">
                <img src={logoIcon} alt="EchoSense" className="w-8 h-8 object-contain" />
            </div>

            {/* Cabeçalho */}
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-[#4A2E7A] mb-1">Olá, que bom te ver aqui!</h2>
                <p className="text-gray-500 text-xs">Faça login para continuar</p>
            </div>

            {/* Formulário */}
            <form onSubmit={entrar} className="flex flex-col gap-4 w-full">
                <div>
                    <label className="block text-xs font-bold text-[#4A2E7A] mb-1.5">E-mail</label>
                    <input
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        disabled={salvando}
                        placeholder="nome@exemplo.com"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-[#4A2E7A] mb-1.5">Senha</label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="senha"
                            required
                            autoComplete="current-password"
                            disabled={salvando}
                            placeholder="••••••••••••"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50 pr-10"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                                className="w-5 h-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d={
                                        showPassword
                                            ? 'M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88'
                                            : 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                                    }
                                />
                            </svg>
                        </button>
                    </div>
                    <div className="flex justify-end mt-1.5">
                        <button
                            type="button"
                            onClick={abrirModalRecuperacao}
                            className="text-xs font-bold text-[#4A2E7A] hover:underline cursor-pointer"
                        >
                            Esqueceu a senha?
                        </button>
                    </div>
                </div>

                {erro && <p role="alert" className="text-xs text-red-600">{erro}</p>}

                <button
                    type="submit"
                    disabled={salvando}
                    className="w-full bg-[#4A2E7A] hover:bg-[#382360] transition-colors text-white py-3 rounded-xl font-bold text-sm shadow-md mt-1 disabled:opacity-50"
                >
                    {salvando ? 'Entrando...' : 'Entrar'}
                </button>
            </form>

            <div className="relative flex py-4 items-center w-full">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink mx-3 text-xs text-gray-400">ou continuar com</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {/* Botão do Google para Mobile */}
            <div className="w-full flex justify-center">
                <GoogleLogin
                    onSuccess={(credentialResponse) => {
                        void handleGoogleSuccess(credentialResponse.credential);
                    }}
                    onError={() => {
                        setErro('Não foi possível concluir o login com o Google.');
                    }}
                    width="300"
                    text="signin_with"
                    shape="pill"
                />
            </div>

            <div className="flex justify-center items-center gap-1.5 mt-4 text-xs">
                <span className="text-gray-500">Não tem uma conta?</span>
                <button
                    type="button"
                    onClick={onGoToSignup}
                    className="text-[#4A2E7A] font-bold hover:underline"
                >
                    Cadastre-se
                </button>
            </div>

            {/* Modal Redefinir Senha */}
            {modalRecuperacaoAberto && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-xl">
                        <div className="flex items-center justify-between mb-1.5">
                            <h3 className="text-base font-bold text-[#4A2E7A]">Redefinir senha</h3>
                            <button
                                type="button"
                                onClick={() => setModalRecuperacaoAberto(false)}
                                className="text-gray-400 hover:text-gray-600 text-sm font-bold px-2"
                                aria-label="Fechar"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mb-4">
                            Informe o e-mail cadastrado e defina uma nova senha.
                        </p>

                        <form onSubmit={handleRedefinirSenha} className="flex flex-col gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-[#4A2E7A] mb-1">E-mail</label>
                                <input
                                    type="email"
                                    required
                                    value={emailRecuperacao}
                                    onChange={(e) => setEmailRecuperacao(e.target.value)}
                                    placeholder="nome@exemplo.com"
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-[#4A2E7A] mb-1">Nova senha</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={novaSenha}
                                    onChange={(e) => setNovaSenha(e.target.value)}
                                    placeholder="Mínimo de 6 caracteres"
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-[#4A2E7A] mb-1">Confirmar nova senha</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={confirmarNovaSenha}
                                    onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                                    placeholder="Repita a nova senha"
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            {erroRecuperacao && (
                                <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-xl">
                                    {erroRecuperacao}
                                </p>
                            )}

                            {sucessoRecuperacao && (
                                <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                                    {sucessoRecuperacao}
                                </p>
                            )}

                            <div className="flex gap-2 mt-1">
                                <button
                                    type="button"
                                    onClick={() => setModalRecuperacaoAberto(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600"
                                >
                                    {sucessoRecuperacao ? 'Voltar ao login' : 'Cancelar'}
                                </button>
                                {!sucessoRecuperacao && (
                                    <button
                                        type="submit"
                                        disabled={redefinindo}
                                        className="flex-1 py-2.5 rounded-xl bg-[#4A2E7A] text-white text-xs font-bold disabled:opacity-50"
                                    >
                                        {redefinindo ? 'Salvando...' : 'Salvar senha'}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}