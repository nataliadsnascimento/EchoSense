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
    onLoginSuccess: (email: string) => void;
    onGoToSignup: () => void;
}

export function LoginDesktop({
                                 onLoginSuccess,
                                 onGoToSignup
                             }: Props) {

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    // Estados do modal de redefinição de senha
    const [modalRecuperacaoAberto, setModalRecuperacaoAberto] = useState(false);
    const [emailRecuperacao, setEmailRecuperacao] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
    const [redefinindo, setRedefinindo] = useState(false);
    const [erroRecuperacao, setErroRecuperacao] = useState('');
    const [sucessoRecuperacao, setSucessoRecuperacao] = useState('');

    async function handleLogin(e: FormEvent<HTMLFormElement>) {

        e.preventDefault();

        if (carregando) return;

        setErro('');

        if (!email.trim() || !senha) {
            setErro('Preencha o e-mail e a senha.');
            return;
        }

        setCarregando(true);

        try {

            await realizarLogin({
                email: email.trim(),
                senha
            });

            setSenha('');

            onLoginSuccess(email.trim());

        } catch (error) {

            setErro(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível realizar o login.'
            );

        } finally {

            setCarregando(false);
        }
    }

    async function handleGoogleSuccess(credential?: string) {

        if (carregando) return;

        if (!credential) {
            setErro('Não foi possível obter a credencial do Google.');
            return;
        }

        setCarregando(true);
        setErro('');

        try {

            const usuario = await realizarLoginComGoogle(credential);
            onLoginSuccess(usuario.email);

        } catch (error) {

            setErro(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível realizar o login com o Google.'
            );

        } finally {

            setCarregando(false);
        }
    }

    function abrirModalRecuperacao() {
        setEmailRecuperacao(email.trim());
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
            setSucessoRecuperacao('Senha redefinida com sucesso! Você já pode entrar.');
            setEmail(emailRecuperacao.trim());
            setSenha('');
        } catch (error) {
            setErroRecuperacao(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível redefinir a senha.'
            );
        } finally {
            setRedefinindo(false);
        }
    }

    return (
        <div className="h-screen w-full flex font-sans overflow-hidden">

            {/* Coluna esquerda */}

            <div className="w-[45%] lg:w-[40%] bg-[#4A2E7A] h-full p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden text-white">

                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />

                <div className="absolute bottom-1/2 left-0 w-48 h-48 bg-[#cb19a5]/10 rounded-full blur-3xl -translate-x-1/2" />

                <div className="flex items-center gap-3 relative z-10">

                    <div className="bg-white p-2 rounded-xl">

                        <img
                            src={logoIcon}
                            alt="Logo"
                            className="w-6 h-6 object-contain"
                        />

                    </div>

                    <div>

                        <h1 className="font-bold text-lg leading-none tracking-wide">
                            EchoSense
                        </h1>

                        <span className="text-[11px] text-purple-200">
                            Sons que viram alerta
                        </span>

                    </div>
                </div>

                <div className="flex-1 flex justify-center items-center relative z-10">

                    <svg
                        width="280"
                        height="280"
                        viewBox="0 0 200 200"
                        className="opacity-80"
                    >

                        <g fill="white">

                            {[
                                4, 12, 24, 40, 60,
                                80, 100, 120, 100,
                                80, 60, 40, 24, 12, 4
                            ].map((height, i) => (

                                <rect
                                    key={i}
                                    x={10 + i * 12}
                                    y={100 - height / 2}
                                    width="6"
                                    height={height}
                                    rx="3"
                                    fillOpacity={
                                        0.2 + (height / 120) * 0.8
                                    }
                                />

                            ))}

                        </g>

                    </svg>

                </div>

                <div className="relative z-10">

                    <h2 className="text-4xl font-bold mb-4 leading-tight">
                        Sons que viram alerta.
                    </h2>

                    <p className="text-base text-purple-200 mb-8 max-w-sm leading-relaxed">
                        Tecnologia que transforma sons importantes em
                        alertas visuais e luz para sua segurança.
                    </p>

                    <div className="flex items-center gap-2 text-sm text-purple-300">

                        <span className="w-2 h-2 bg-white rounded-full" />

                        Mais autonomia. Mais segurança.

                    </div>
                </div>
            </div>

            {/* Coluna direita */}

            <div className="flex-1 bg-white h-full flex flex-col justify-center px-16 lg:px-32 relative overflow-y-auto">

                <div className="text-center mb-12">

                    <h2 className="text-4xl font-bold text-[#4A2E7A] mb-3">
                        Olá, que bom te ver aqui!
                    </h2>

                    <p className="text-gray-500 text-base">
                        Faça login para continuar
                    </p>

                </div>

                {/* Formulário conectado ao backend */}

                <form
                    onSubmit={handleLogin}
                    className="flex flex-col gap-6 max-w-md mx-auto w-full"
                >

                    <div>

                        <label
                            htmlFor="email"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            E-mail
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            required
                            autoComplete="email"
                            disabled={carregando}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            placeholder="nome@exemplo.com"
                            className="w-full px-5 py-4 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all"
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="senha"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            Senha
                        </label>

                        <div className="relative">

                            <input
                                id="senha"
                                type={
                                    showPassword
                                        ? 'text'
                                        : 'password'
                                }
                                value={senha}
                                required
                                autoComplete="current-password"
                                disabled={carregando}
                                onChange={(e) =>
                                    setSenha(e.target.value)
                                }
                                placeholder="••••••••••••"
                                className="w-full px-5 py-4 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all pr-12"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? 'Ocultar senha'
                                        : 'Mostrar senha'
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >

                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="w-6 h-6"
                                >

                                    {showPassword ? (

                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M3 3l18 18M10.5 10.5a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7a12 12 0 01-3 4M6 6c-2 2-3 4-4 6 1 3 5 7 10 7 1.7 0 3.2-.4 4.5-1"
                                        />

                                    ) : (

                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                        />

                                    )}

                                </svg>

                            </button>

                        </div>

                        <div className="flex justify-end mt-3">

                            <button
                                type="button"
                                onClick={abrirModalRecuperacao}
                                className="text-sm font-bold text-[#4A2E7A] hover:underline cursor-pointer"
                            >
                                Esqueceu a senha?
                            </button>

                        </div>

                    </div>

                    {/* Tratamento dos erros de login */}

                    {erro && (

                        <div
                            role="alert"
                            className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl"
                        >
                            {erro}
                        </div>

                    )}

                    <button
                        type="submit"
                        disabled={carregando}
                        className="w-full bg-[#4A2E7A] hover:bg-[#382360] transition-colors text-white py-4 rounded-xl font-bold text-base shadow-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >

                        {carregando
                            ? 'Entrando...'
                            : 'Entrar'}

                    </button>

                </form>

                <div className="relative flex py-8 items-center max-w-md mx-auto w-full">

                    <div className="flex-grow border-t border-gray-200" />

                    <span className="flex-shrink mx-4 text-sm text-gray-400">
                        ou continuar com
                    </span>

                    <div className="flex-grow border-t border-gray-200" />

                </div>

                {/* Botão do Google para Desktop */}

                <div className="max-w-md mx-auto w-full flex justify-center">

                    <GoogleLogin
                        onSuccess={(credentialResponse) => {
                            void handleGoogleSuccess(credentialResponse.credential);
                        }}
                        onError={() => {
                            setErro('Não foi possível concluir o login com o Google.');
                        }}
                        width="380"
                        text="signin_with"
                        shape="pill"
                    />

                </div>

                <div className="flex justify-center items-center gap-2 mt-10 text-base">

                    <span className="text-gray-500">
                        Não tem uma conta?
                    </span>

                    <button
                        type="button"
                        onClick={onGoToSignup}
                        className="text-[#4A2E7A] font-bold hover:underline cursor-pointer"
                    >
                        Cadastre-se
                    </button>

                </div>

            </div>

            {/* Modal Redefinir Senha */}
            {modalRecuperacaoAberto && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-bold text-[#4A2E7A]">Redefinir senha</h3>
                            <button
                                type="button"
                                onClick={() => setModalRecuperacaoAberto(false)}
                                className="text-gray-400 hover:text-gray-600 text-lg font-bold px-2 cursor-pointer"
                                aria-label="Fechar"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-sm text-gray-500 mb-5">
                            Informe o e-mail da sua conta e escolha uma nova senha.
                        </p>

                        <form onSubmit={handleRedefinirSenha} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-xs font-bold text-[#4A2E7A] mb-1.5">E-mail</label>
                                <input
                                    type="email"
                                    required
                                    value={emailRecuperacao}
                                    onChange={(e) => setEmailRecuperacao(e.target.value)}
                                    placeholder="nome@exemplo.com"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#4A2E7A] mb-1.5">Nova senha</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={novaSenha}
                                    onChange={(e) => setNovaSenha(e.target.value)}
                                    placeholder="Mínimo de 6 caracteres"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#4A2E7A] mb-1.5">Confirmar nova senha</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={confirmarNovaSenha}
                                    onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                                    placeholder="Repita a nova senha"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-[#5D4A88] bg-gray-50"
                                />
                            </div>

                            {erroRecuperacao && (
                                <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl">
                                    {erroRecuperacao}
                                </p>
                            )}

                            {sucessoRecuperacao && (
                                <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                                    {sucessoRecuperacao}
                                </p>
                            )}

                            <div className="flex gap-3 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalRecuperacaoAberto(false)}
                                    className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                                >
                                    {sucessoRecuperacao ? 'Voltar ao login' : 'Cancelar'}
                                </button>
                                {!sucessoRecuperacao && (
                                    <button
                                        type="submit"
                                        disabled={redefinindo}
                                        className="flex-1 py-3 rounded-xl bg-[#4A2E7A] hover:bg-[#382360] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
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