import { useState } from 'react';
import type { FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import logoIcon from '../../assets/som.png';

import {
    cadastrarUsuario,
    realizarLogin
} from '../../services/autenticacao';

interface Props {
    onSignupSuccess: (name: string, email: string) => void;
    onGoToLogin: () => void;
}

export function SignupDesktop({
    onSignupSuccess,
    onGoToLogin
}: Props) {

    const [showPassword, setShowPassword] = useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [nomeCompleto, setNomeCompleto] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [aceitouTermos, setAceitouTermos] = useState(false);

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');
    const [contaCriada, setContaCriada] = useState(false);

    async function handleSignup(
        e: FormEvent<HTMLFormElement>
    ) {

        e.preventDefault();

        if (carregando || contaCriada) return;

        setErro('');

        const nomeNormalizado = nomeCompleto
            .trim()
            .replace(/\s+/g, ' ');

        const partesNome = nomeNormalizado.split(' ');

        if (partesNome.length < 2) {
            setErro('Informe seu nome e sobrenome.');
            return;
        }

        if (!email.trim()) {
            setErro('Informe seu e-mail.');
            return;
        }

        if (senha.length < 6) {
            setErro('A senha deve possuir pelo menos 6 caracteres.');
            return;
        }

        if (senha !== confirmarSenha) {
            setErro('As senhas não coincidem.');
            return;
        }

        if (!aceitouTermos) {
            setErro('Você precisa aceitar os termos de uso.');
            return;
        }

        const nome = partesNome[0];

        const sobrenome = partesNome
            .slice(1)
            .join(' ');

        const emailNormalizado = email.trim();

        setCarregando(true);

        let cadastroConcluido = false;

        try {

            // Cadastro real no backend

            await cadastrarUsuario({
                nome,
                sobrenome,
                email: emailNormalizado,
                senha
            });

            cadastroConcluido = true;

            // Autenticação automática após o cadastro

            await realizarLogin({
                email: emailNormalizado,
                senha
            });

            setSenha('');
            setConfirmarSenha('');

            // Envia os dados para o App.tsx

            onSignupSuccess(
                nomeNormalizado,
                emailNormalizado
            );

        } catch (error) {

            if (cadastroConcluido) {

                setContaCriada(true);

                setErro(
                    'Conta criada com sucesso. ' +
                    'Entre pela tela de login para continuar.'
                );

            } else {

                setErro(
                    error instanceof Error
                        ? error.message
                        : 'Não foi possível realizar o cadastro.'
                );
            }

        } finally {

            setCarregando(false);
        }
    }

    return (
        <div className="h-screen w-full flex font-sans overflow-hidden">

            {/* COLUNA ESQUERDA */}

            <div className="w-[45%] lg:w-[40%] bg-[#4A2E7A] h-full p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden text-white">

                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />

                <div className="absolute bottom-1/2 left-0 w-48 h-48 bg-[#cb19a5]/10 rounded-full blur-3xl -translate-y-1/2" />

                {/* Logo */}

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

                {/* Onda sonora */}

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

                {/* Textos */}

                <div className="relative z-10">

                    <h2 className="text-4xl font-bold mb-4 leading-tight">
                        Mais segurança começa aqui.
                    </h2>

                    <p className="text-base text-purple-200 mb-8 max-w-sm leading-relaxed">
                        Tecnologia que transforma sons importantes
                        em alertas visuais e luz para sua tranquilidade.
                    </p>

                    <div className="flex items-center gap-2 text-sm text-purple-300">

                        <span className="w-2 h-2 bg-white rounded-full" />

                        Mais autonomia. Mais segurança.

                    </div>

                </div>

            </div>

            {/* COLUNA DIREITA */}

            <div className="flex-1 bg-white h-full flex flex-col justify-center px-16 lg:px-32 relative overflow-y-auto">

                <div className="text-center mb-10 mt-8">

                    <h2 className="text-4xl font-bold text-[#4A2E7A] mb-3">
                        Criar conta
                    </h2>

                    <p className="text-gray-500 text-base">
                        Preencha seus dados para começar
                    </p>

                </div>

                <form
                    onSubmit={handleSignup}
                    className="flex flex-col gap-5 max-w-md mx-auto w-full pb-8"
                >

                    {/* Nome completo */}

                    <div>

                        <label
                            htmlFor="nomeCompleto"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            Nome completo
                        </label>

                        <input
                            id="nomeCompleto"
                            type="text"
                            value={nomeCompleto}
                            onChange={(e) =>
                                setNomeCompleto(e.target.value)
                            }
                            autoComplete="name"
                            placeholder="Seu nome"
                            required
                            disabled={carregando || contaCriada}
                            className="w-full px-5 py-3.5 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all"
                        />

                    </div>

                    {/* E-mail */}

                    <div>

                        <label
                            htmlFor="emailCadastro"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            E-mail
                        </label>

                        <input
                            id="emailCadastro"
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            autoComplete="email"
                            placeholder="nome@exemplo.com"
                            required
                            disabled={carregando || contaCriada}
                            className="w-full px-5 py-3.5 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all"
                        />

                    </div>

                    {/* Senha */}

                    <div>

                        <label
                            htmlFor="senhaCadastro"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            Senha
                        </label>

                        <div className="relative">

                            <input
                                id="senhaCadastro"
                                type={
                                    showPassword
                                        ? 'text'
                                        : 'password'
                                }
                                value={senha}
                                onChange={(e) =>
                                    setSenha(e.target.value)
                                }
                                autoComplete="new-password"
                                placeholder="Mínimo de 6 caracteres"
                                minLength={6}
                                required
                                disabled={carregando || contaCriada}
                                className="w-full px-5 py-3.5 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all pr-12"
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

                                {showPassword
                                    ? <EyeOff size={24} />
                                    : <Eye size={24} />}

                            </button>

                        </div>

                    </div>

                    {/* Confirmar senha */}

                    <div>

                        <label
                            htmlFor="confirmarSenha"
                            className="block text-sm font-bold text-[#4A2E7A] mb-2"
                        >
                            Confirme sua senha
                        </label>

                        <div className="relative">

                            <input
                                id="confirmarSenha"
                                type={
                                    showConfirmPassword
                                        ? 'text'
                                        : 'password'
                                }
                                value={confirmarSenha}
                                onChange={(e) =>
                                    setConfirmarSenha(e.target.value)
                                }
                                autoComplete="new-password"
                                placeholder="Repita a senha"
                                required
                                disabled={carregando || contaCriada}
                                className="w-full px-5 py-3.5 rounded-xl border border-gray-200 text-base text-gray-800 focus:outline-none focus:border-[#5D4A88] focus:ring-2 focus:ring-[#5D4A88]/20 bg-gray-50 transition-all pr-12"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword(
                                        !showConfirmPassword
                                    )
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? 'Ocultar confirmação de senha'
                                        : 'Mostrar confirmação de senha'
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >

                                {showConfirmPassword
                                    ? <EyeOff size={24} />
                                    : <Eye size={24} />}

                            </button>

                        </div>

                    </div>

                    {/* Termos */}

                    <div className="mt-2">

                        <label className="flex items-center gap-3 cursor-pointer group">

                            <input
                                type="checkbox"
                                checked={aceitouTermos}
                                onChange={(e) =>
                                    setAceitouTermos(e.target.checked)
                                }
                                required
                                disabled={carregando || contaCriada}
                                className="w-5 h-5 rounded border-gray-300 text-[#4A2E7A] focus:ring-[#4A2E7A] cursor-pointer accent-[#4A2E7A]"
                            />

                            <span className="text-sm text-gray-600">

                                Li e concordo com os{' '}

                                <a
                                    href="#termos"
                                    className="text-[#4A2E7A] font-bold hover:underline"
                                >
                                    termos de uso
                                </a>

                                {' '}e{' '}

                                <a
                                    href="#privacidade"
                                    className="text-[#4A2E7A] font-bold hover:underline"
                                >
                                    política de privacidade
                                </a>.

                            </span>

                        </label>

                    </div>

                    {/* Mensagens de erro */}

                    {erro && (

                        <div
                            role="alert"
                            className={`border text-sm p-3 rounded-xl ${
                                contaCriada
                                    ? 'bg-green-50 border-green-200 text-green-700'
                                    : 'bg-red-50 border-red-200 text-red-600'
                            }`}
                        >

                            {erro}

                        </div>

                    )}

                    {/* Cadastrar */}

                    <button
                        type="submit"
                        disabled={carregando || contaCriada}
                        className="w-full bg-[#4A2E7A] hover:bg-[#382360] transition-colors text-white py-4 rounded-xl font-bold text-base shadow-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    >

                        {carregando
                            ? 'Cadastrando...'
                            : contaCriada
                                ? 'Conta criada'
                                : 'Cadastrar'}

                    </button>

                </form>

                {/* Ir para login */}

                <div className="flex justify-center items-center gap-2 mt-4 text-base pb-8">

                    <span className="text-gray-500">
                        Já tem uma conta?
                    </span>

                    <button
                        type="button"
                        onClick={onGoToLogin}
                        disabled={carregando}
                        className="text-[#4A2E7A] font-bold hover:underline"
                    >

                        Entrar

                    </button>

                </div>

            </div>

        </div>
    );
}