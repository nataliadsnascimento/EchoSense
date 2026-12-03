import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

import {
    Bell,
    ChevronDown,
    ChevronRight,
    House,
    UserRound,
    Pencil,
    LockKeyhole,
    MonitorSmartphone,
    SlidersHorizontal,
    Gauge,
    X
} from 'lucide-react';

import { SidebarDesktop } from '../../components/SidebarDesktop';
import {
    atualizarDadosUsuario,
    obterUsuario,
    type UsuarioAutenticado
} from '../../services/autenticacao';

interface UserProfileDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    confiancaMinima?: number | null;
    salvandoConfianca?: boolean;
    erroConfianca?: string | null;
    onAlterarConfianca?: (valor: number) => void;
    onAtualizarUsuario?: (usuario: UsuarioAutenticado) => void;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

const opcoesPerfil = [
    {
        id: 'editar',
        titulo: 'Editar perfil',
        descricao: 'Nome, sobrenome e e-mail',
        Icone: Pencil
    },
    {
        id: 'senha',
        titulo: 'Alterar senha',
        descricao: 'Atualize sua senha de acesso',
        Icone: LockKeyhole
    },
    {
        id: 'dispositivos',
        titulo: 'Dispositivos',
        descricao: '3 dispositivos conectados',
        Icone: MonitorSmartphone
    },
    {
        id: 'preferencias',
        titulo: 'Preferências',
        descricao: 'Idioma e acessibilidade',
        Icone: SlidersHorizontal
    }
];

function dividirNomeSobrenome(nomeCompleto: string): { nome: string; sobrenome: string } {
    const partes = nomeCompleto.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) {
        return { nome: 'Usuário', sobrenome: '' };
    }
    if (partes.length === 1) {
        return { nome: partes[0], sobrenome: '' };
    }
    return {
        nome: partes[0],
        sobrenome: partes.slice(1).join(' ')
    };
}

export function UserProfileDesktop({
                                       userName,
                                       userEmail,
                                       currentEnvironment,
                                       confiancaMinima = null,
                                       salvandoConfianca = false,
                                       erroConfianca = null,
                                       onAlterarConfianca,
                                       onAtualizarUsuario,
                                       onNavigate,
                                       onLogout
                                   }: UserProfileDesktopProps) {
    const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null);

    const usuarioAtual = obterUsuario();
    const iniciais = dividirNomeSobrenome(userName);

    const [nomeEdit, setNomeEdit] = useState(usuarioAtual?.nome || iniciais.nome);
    const [sobrenomeEdit, setSobrenomeEdit] = useState(usuarioAtual?.sobrenome || iniciais.sobrenome);
    const [emailEdit, setEmailEdit] = useState(userEmail || usuarioAtual?.email || '');

    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    const [salvandoModal, setSalvandoModal] = useState(false);
    const [erroModal, setErroModal] = useState<string | null>(null);
    const [sucessoModal, setSucessoModal] = useState<string | null>(null);

    useEffect(() => {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(userName);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(userEmail || atual?.email || '');
    }, [userName, userEmail]);

    const opcaoAberta = opcoesPerfil.find(
        (opcao) => opcao.id === opcaoSelecionada
    );

    function abrirOpcao(id: string) {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(userName);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(userEmail || atual?.email || '');
        setNovaSenha('');
        setConfirmarSenha('');
        setErroModal(null);
        setSucessoModal(null);
        setOpcaoSelecionada(id);
    }

    async function handleSalvarPerfil(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvandoModal) return;

        const idUsuario = obterUsuario()?.id;
        if (!idUsuario) {
            setErroModal('Sessão inválida. Faça login novamente.');
            return;
        }

        if (!nomeEdit.trim() || !emailEdit.trim()) {
            setErroModal('Preencha o nome e o e-mail.');
            return;
        }

        setSalvandoModal(true);
        setErroModal(null);
        setSucessoModal(null);

        try {
            const atualizado = await atualizarDadosUsuario(idUsuario, {
                nome: nomeEdit.trim(),
                sobrenome: sobrenomeEdit.trim(),
                email: emailEdit.trim()
            });
            onAtualizarUsuario?.(atualizado);
            setSucessoModal('Perfil atualizado com sucesso.');
        } catch (err) {
            setErroModal(
                err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.'
            );
        } finally {
            setSalvandoModal(false);
        }
    }

    async function handleSalvarSenha(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvandoModal) return;

        const idUsuario = obterUsuario()?.id;
        if (!idUsuario) {
            setErroModal('Sessão inválida. Faça login novamente.');
            return;
        }

        if (novaSenha.length < 6) {
            setErroModal('A nova senha deve ter no mínimo 6 caracteres.');
            return;
        }

        if (novaSenha !== confirmarSenha) {
            setErroModal('As senhas não coincidem.');
            return;
        }

        setSalvandoModal(true);
        setErroModal(null);
        setSucessoModal(null);

        try {
            const atualizado = await atualizarDadosUsuario(idUsuario, {
                nome: nomeEdit.trim() || iniciais.nome,
                sobrenome: sobrenomeEdit.trim() || iniciais.sobrenome,
                email: emailEdit.trim() || userEmail,
                senha: novaSenha
            });
            onAtualizarUsuario?.(atualizado);
            setNovaSenha('');
            setConfirmarSenha('');
            setSucessoModal('Senha alterada com sucesso.');
        } catch (err) {
            setErroModal(
                err instanceof Error ? err.message : 'Não foi possível alterar a senha.'
            );
        } finally {
            setSalvandoModal(false);
        }
    }

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">

            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">

                {/* CABEÇALHO */}
                <header className="flex min-h-[88px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-4 lg:px-10">

                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Meu perfil
                        </h1>

                        <p className="mt-1 text-xs text-[#B4AEC9]">
                            Gerencie suas informações pessoais e preferências
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* AMBIENTE ATUAL */}
                        <div className="flex items-center gap-2 rounded-xl border border-[#352C57] bg-[#241E3B] px-3 py-2 text-[#C4B2FF]">

                            <House size={16} />

                            <div className="text-[10px] leading-tight">
                                <div className="text-white">
                                    Ambiente atual
                                </div>

                                <div className="font-semibold text-[#B4A7DC]">
                                    {currentEnvironment?.trim() || 'Casa'}
                                </div>
                            </div>

                            <ChevronDown size={14} />
                        </div>

                        {/* NOTIFICAÇÕES */}
                        <button
                            type="button"
                            aria-label="Notificações"
                            onClick={() => onNavigate?.('alertas')}
                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={17} />

                            <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#E95767]" />
                        </button>

                        {/* USUÁRIO */}
                        <div className="flex items-center gap-2">

                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                <UserRound size={16} />
                            </div>

                            <span className="max-w-24 truncate text-xs text-[#F3F1F8]">
                                {(userName.trim() || 'Usuário').split(' ')[0]}
                            </span>

                            <ChevronDown
                                size={13}
                                className="text-[#B4AEC9]"
                            />
                        </div>
                    </div>
                </header>

                {/* CONTEÚDO DA PÁGINA */}
                <main className="flex-1 p-6 lg:p-8">

                    <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">

                        {/* COLUNA ESQUERDA: PERFIL + CONFIANÇA MÍNIMA */}
                        <div className="flex flex-col gap-6">
                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-7">

                                {/* FOTO DO USUÁRIO */}
                                <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                    <UserRound
                                        size={49}
                                        strokeWidth={1.3}
                                    />
                                </div>

                                {/* NOME */}
                                <h2 className="text-xl font-bold text-white">
                                    {userName.trim() || 'Usuário'}
                                </h2>

                                {/* E-MAIL */}
                                <p className="mt-2 break-all text-sm text-[#B4AEC9]">
                                    {userEmail || 'email@exemplo.com'}
                                </p>

                                {/* STATUS DA CONTA */}
                                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#254938] bg-[#172E23] px-3 py-1.5 text-xs font-medium text-[#6EE7A8]">

                                    <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7A8]" />

                                    Conta ativa
                                </div>
                            </section>

                            {/* CONFIANÇA MÍNIMA */}
                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                        <Gauge size={18} />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="confianca-desktop"
                                            className="block text-sm font-bold text-white"
                                        >
                                            Confiança mínima
                                        </label>
                                        <span className="text-xs text-[#B4AEC9]">
                                            Limiar para registrar alertas
                                        </span>
                                    </div>
                                </div>

                                <select
                                    id="confianca-desktop"
                                    disabled={salvandoConfianca || confiancaMinima === null || !onAlterarConfianca}
                                    value={confiancaMinima ?? ''}
                                    onChange={(e) => onAlterarConfianca?.(Number(e.target.value))}
                                    className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm font-medium text-white focus:border-[#6C47FF] focus:outline-none disabled:opacity-50"
                                >
                                    {confiancaMinima === null && <option value="">Indisponível</option>}
                                    {[50, 60, 70, 80, 90].map((n) => (
                                        <option key={n} value={n}>
                                            {n}%
                                        </option>
                                    ))}
                                </select>

                                {salvandoConfianca && (
                                    <p className="mt-2 text-xs text-[#C4B2FF]">
                                        Salvando confiança...
                                    </p>
                                )}

                                {erroConfianca && (
                                    <p role="alert" className="mt-2 text-xs text-red-400">
                                        {erroConfianca}
                                    </p>
                                )}
                            </section>
                        </div>

                        {/* CARTÃO CONTA E PREFERÊNCIAS */}
                        <section className="min-h-[340px] rounded-2xl border border-[#25213D] bg-[#161324] px-6 py-5">

                            <h2 className="mb-4 text-base font-bold text-white">
                                Conta e preferências
                            </h2>

                            <div className="flex flex-col">

                                {opcoesPerfil.map((opcao) => {

                                    const Icone = opcao.Icone;

                                    return (
                                        <button
                                            key={opcao.id}
                                            type="button"
                                            onClick={() => abrirOpcao(opcao.id)}
                                            className="flex w-full items-center gap-4 border-b border-[#25213D] px-1 py-4 text-left transition-colors last:border-b-0 hover:bg-[#1E1A33] cursor-pointer"
                                        >

                                            {/* ÍCONE */}
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                                <Icone size={19} />

                                            </div>

                                            {/* INFORMAÇÕES */}
                                            <div className="min-w-0 flex-1">

                                                <h3 className="text-sm font-semibold text-white">
                                                    {opcao.titulo}
                                                </h3>

                                                <p className="mt-1 text-xs text-[#B4AEC9]">
                                                    {opcao.descricao}
                                                </p>

                                            </div>

                                            {/* SETA */}
                                            <ChevronRight
                                                size={18}
                                                className="shrink-0 text-[#9A94B2]"
                                            />
                                        </button>
                                    );
                                })}

                            </div>
                        </section>
                    </div>
                </main>
            </div>

            {/* BARRA LATERAL DO PROJETO */}
            <SidebarDesktop
                activeTab="perfil"
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />

            {/* MODAL DAS OPÇÕES */}
            {opcaoAberta && (

                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    role="presentation"
                    onClick={() => setOpcaoSelecionada(null)}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-modal-perfil"
                        onClick={(evento) => evento.stopPropagation()}
                        className="w-full max-w-md rounded-2xl border border-[#2C2747] bg-[#161324] p-6 shadow-2xl"
                    >

                        <div className="flex items-center justify-between gap-4">

                            <h2
                                id="titulo-modal-perfil"
                                className="text-lg font-bold text-white"
                            >
                                {opcaoAberta.titulo}
                            </h2>

                            <button
                                type="button"
                                aria-label="Fechar"
                                onClick={() => setOpcaoSelecionada(null)}
                                className="rounded-lg p-2 text-[#B4AEC9] transition-colors hover:bg-[#25203E] hover:text-white cursor-pointer"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {opcaoAberta.id === 'editar' ? (
                            <form onSubmit={handleSalvarPerfil} className="mt-4 flex flex-col gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Nome
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={nomeEdit}
                                        onChange={(e) => setNomeEdit(e.target.value)}
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Sobrenome
                                    </label>
                                    <input
                                        type="text"
                                        value={sobrenomeEdit}
                                        onChange={(e) => setSobrenomeEdit(e.target.value)}
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        E-mail
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={emailEdit}
                                        onChange={(e) => setEmailEdit(e.target.value)}
                                        placeholder="nome@exemplo.com"
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                {erroModal && (
                                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="mt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setOpcaoSelecionada(null)}
                                        className="flex-1 rounded-xl border border-[#352C57] bg-transparent px-4 py-3 text-sm font-semibold text-[#B4AEC9] hover:bg-[#25203E] cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Salvar alterações'}
                                    </button>
                                </div>
                            </form>
                        ) : opcaoAberta.id === 'senha' ? (
                            <form onSubmit={handleSalvarSenha} className="mt-4 flex flex-col gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Nova senha
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={novaSenha}
                                        onChange={(e) => setNovaSenha(e.target.value)}
                                        placeholder="Mínimo de 6 caracteres"
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Confirmar nova senha
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={confirmarSenha}
                                        onChange={(e) => setConfirmarSenha(e.target.value)}
                                        placeholder="Repita a nova senha"
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                {erroModal && (
                                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="mt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setOpcaoSelecionada(null)}
                                        className="flex-1 rounded-xl border border-[#352C57] bg-transparent px-4 py-3 text-sm font-semibold text-[#B4AEC9] hover:bg-[#25203E] cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Alterar senha'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <p className="mt-3 text-sm text-[#B4AEC9]">
                                    {opcaoAberta.descricao}
                                </p>

                                <p className="mt-5 rounded-xl border border-[#2C2747] bg-[#1C1830] p-4 text-sm text-[#E5E0F5]">
                                    Esta opção está preparada visualmente.
                                    A integração será realizada posteriormente
                                    pela equipe.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setOpcaoSelecionada(null)}
                                    className="mt-6 w-full rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] cursor-pointer"
                                >
                                    Fechar
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}