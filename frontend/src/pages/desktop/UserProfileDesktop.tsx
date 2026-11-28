
import { useState } from 'react';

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
    X
} from 'lucide-react';

import { SidebarDesktop } from '../../components/SidebarDesktop';

interface UserProfileDesktop {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

const opcoesPerfil = [
    {
        id: 'editar',
        titulo: 'Editar perfil',
        descricao: 'Nome, e-mail e foto',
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

export function UserProfileDesktop({
    userName,
    userEmail,
    onNavigate,
    currentEnvironment,
    onLogout
}: UserProfileDesktop) {

    // Controle visual. A integração será realizada depois.
    const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null);

    const opcaoAberta = opcoesPerfil.find(
        (opcao) => opcao.id === opcaoSelecionada
    );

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

                        {/* CARTÃO DO PERFIL */}
                        <section className="min-h-[340px] rounded-2xl border border-[#25213D] bg-[#161324] p-7">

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
                                            onClick={() => setOpcaoSelecionada(opcao.id)}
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

            {/* MODAL VISUAL DAS OPÇÕES */}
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
                    </div>
                </div>
            )}
        </div>
    );
}
