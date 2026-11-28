
import React, { useState } from 'react';
import logoIcon from '../assets/iconeBarra.png';

import {
    LayoutGrid,
    History,
    Volume2,
    Bell,
    Settings,
    HelpCircle,
    Info,
    LogOut,
    User,
    ChevronRight,
    AlertTriangle,
    X
} from 'lucide-react';

interface SidebarDesktopProps {
    activeTab?: string;
    alertCount?: number;
    onNavigate?: (tab: string) => void;
    onNavigateToHome?: () => void;
    onNavigateToHistory?: () => void;
    onNavigateToDetect?: () => void;
    onNavigateToAlerts?: () => void;
    onLogout?: () => void;
    userName: string;
    userEmail: string;
}

export function SidebarDesktop({
    activeTab = 'inicio',
    alertCount,
    onNavigate,
    onNavigateToHome,
    onNavigateToHistory,
    onNavigateToDetect,
    onNavigateToAlerts,
    onLogout,
    userName,
    userEmail
}: SidebarDesktopProps) {
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    function handleConfirmLogout() {
        setShowLogoutModal(false);
        onLogout?.();
    }

    return (
        <>
        <aside className="w-[280px] lg:w-[300px] bg-[#111029] text-white min-h-screen self-stretch p-6 flex flex-col justify-between shrink-0 shadow-xl">

            <div>

                {/* Logo EchoSense */}
                <div className="flex items-center gap-3 mb-8">

                    <div className="bg-purple-600/30 p-2 rounded-xl border border-purple-500/30">
                        <img
                            src={logoIcon}
                            alt="Logo"
                            className="w-6 h-6 object-contain filter brightness-200"
                        />
                    </div>

                    <div>
                        <h2 className="font-bold text-base leading-none tracking-wide text-white">
                            EchoSense
                        </h2>

                        <span className="text-[10px] text-purple-300/70">
                            Sons que viram alerta
                        </span>
                    </div>

                </div>

                {/* MENU PRINCIPAL */}
                <div className="mb-6">

                    <span className="text-[10px] font-bold text-purple-300/40 uppercase tracking-wider block mb-3">
                        Principal
                    </span>

                    <div className="flex flex-col gap-1">

                        {/* Início */}
                        <button
                            onClick={() => {
                                onNavigateToHome?.();
                                onNavigate?.('inicio')}}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-bold text-xs shadow-md transition-colors cursor-pointer ${
                                activeTab === 'inicio'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <LayoutGrid size={18} />
                            Início
                        </button>

                        {/* Histórico */}
                        <button
                            type="button"
                            onClick={() => {
                                onNavigateToHistory?.();
                                onNavigate?.('historico');
                            }}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'historico'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <History size={18} />
                            Histórico
                        </button>

                        {/* Detectar sons */}
                        <button
                            type="button"
                            onClick={() => {
                                onNavigateToDetect?.();
                                onNavigate?.('detectar');
                            }}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'detectar'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <Volume2 size={18} />
                            Detectar sons
                        </button>

                        {/* Alertas */}
                        <button
                            type="button"
                            onClick={() => {
                                onNavigateToAlerts?.();
                                onNavigate?.('alertas')}}
                            className={`flex items-center justify-between w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'alertas'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <Bell size={18} />
                                Alertas
                            </div>

                            {typeof alertCount === 'number' && alertCount > 0 && (
                                <span className="bg-purple-600/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                        {alertCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* MENU DE PREFERÊNCIAS */}
                <div>

                    <span className="text-[10px] font-bold text-purple-300/40 uppercase tracking-wider block mb-3">
                        Preferências
                    </span>

                    <div className="flex flex-col gap-1">

                        {/* Configurações */}
                        <button
                            type="button"
                            onClick={() => onNavigate?.('configuracoes')}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'configuracoes'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <Settings size={18} />
                            Configurações
                        </button>

                        {/* Ajuda e suporte */}
                        <button
                            type="button"
                            onClick={() => onNavigate?.('ajuda')}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'ajuda'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <HelpCircle size={18} />
                            Ajuda e suporte
                        </button>

                        {/* Sobre o app */}
                        <button
                            type="button"
                            onClick={() => onNavigate?.('sobre')}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-xs transition-colors cursor-pointer ${
                                activeTab === 'sobre'
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'text-purple-200/70 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <Info size={18} />
                            Sobre o app
                        </button>

                    </div>
                </div>

            </div>

            {/* ÁREA DO USUÁRIO */}
            <div className="flex flex-col gap-3 pt-4 border-t border-white/5">

                <button
                    type="button"
                    onClick={() => onNavigate?.('perfil')}
                    title="Abrir meu perfil"
                    className={`w-full rounded-2xl p-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer border ${
                        activeTab === 'perfil'
                            ? 'bg-[#6C47FF]/25 border-[#6C47FF]/60'
                            : 'bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10'
                    }`}
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 shrink-0 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center font-bold">
                            <User size={18} />
                        </div>

                        <div className="overflow-hidden">
                            <strong className="text-xs text-white block truncate">
                                {userName.trim() || 'Usuário'}
                            </strong>

                            <span className="text-[10px] text-purple-300/60 block truncate">
                                {userEmail.trim() || 'email@exemplo.com'}
                            </span>
                        </div>
                    </div>

                    <ChevronRight size={16} className="shrink-0 text-purple-300/60" />
                </button>
                {/* Sair da conta */}
                <button
                    type="button"
                    onClick={() => setShowLogoutModal(true)}
                    className="flex items-center gap-2 text-rose-400 hover:text-rose-300 text-xs font-bold px-2 py-1 transition-colors cursor-pointer"
                >
                    <LogOut size={16} />
                    Sair da conta
                </button>
            </div>
        </aside>

        {showLogoutModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-2xl border border-[#25213D] bg-[#161324] p-6 text-white shadow-2xl">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#542431] bg-[#331820] text-[#FF7A88]">
                                <AlertTriangle size={20} />
                            </div>

                            <div>
                                <h3 className="text-base font-bold text-white">
                                    Tem certeza que deseja sair?
                                </h3>
                                <p className="mt-0.5 text-xs text-[#B4AEC9]">
                                    Você encerrará a sessão atual no EchoSense.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowLogoutModal(false)}
                            aria-label="Fechar modal"
                            className="rounded-lg p-1 text-[#B4AEC9] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowLogoutModal(false)}
                            className="rounded-xl border border-[#2C2747] bg-[#1C1830] px-4 py-2.5 text-xs font-semibold text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            onClick={handleConfirmLogout}
                            className="rounded-xl bg-[#DF1B24] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#c5161e] cursor-pointer"
                        >
                            Sair da conta
                        </button>
                    </div>
                </div>
            </div>
        )}
    </>
    );
}
