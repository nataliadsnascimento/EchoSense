import {
    Home,
    Folder,
    Search,
    Bell,
    Settings,
    LogOut,
    Menu,
    RefreshCw
} from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (page: string) => void;
    onOpenSettings?: () => void;
    onOpenLogoutModal: () => void;
    userName?: string;
    activePage?: string;
    pendentesSincronizacao?: number;
}

export function Sidebar({
                            isOpen,
                            onClose,
                            onNavigate,
                            onOpenLogoutModal,
                            userName = 'Usuário',
                            onOpenSettings,
                            activePage = 'home',
                            pendentesSincronizacao = 0
                        }: SidebarProps) {
    if (!isOpen) return null;

    const navItems = [
        { id: 'home', label: 'Início', icon: Home, onClick: () => onNavigate('home') },
        { id: 'historico', label: 'Histórico', icon: Folder, onClick: () => onNavigate('historico') },
        { id: 'detectar', label: 'Detectar sons', icon: Search, onClick: () => onNavigate('detectar') },
        { id: 'alertas', label: 'Alertas', icon: Bell, onClick: () => onNavigate('alertas') },
        {
            id: 'sincronizacao-offline',
            label: 'Sincronização',
            icon: RefreshCw,
            badge: pendentesSincronizacao > 0 ? pendentesSincronizacao : undefined,
            onClick: () => onNavigate('sincronizacao-offline')
        },
        {
            id: 'configuracoes',
            label: 'Configurações',
            icon: Settings,
            onClick: () => {
                if (onOpenSettings) {
                    onOpenSettings();
                } else {
                    onNavigate('configuracoes');
                }
            }
        }
    ];

    return (
        <div className="fixed inset-0 z-50 flex font-sans">
            {/* Fundo escurecido da gaveta */}
            <div
                className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                onClick={onClose}
            />

            {/* Conteúdo da Sidebar */}
            <aside className="relative w-4/5 max-w-xs bg-[#5D4A88] text-white flex flex-col justify-between p-5 z-10 shadow-2xl h-full">
                <div>
                    {/* Cabeçalho */}
                    <div className="flex items-center gap-2.5 mb-6 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Fechar menu"
                            className="p-1.5 rounded-xl text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <Menu size={20} strokeWidth={2} />
                        </button>
                        <h1 className="text-xl font-bold tracking-tight">EchoSense</h1>
                    </div>

                    {/* Perfil do Usuário Logado */}
                    <div className="mb-6">
                        <h2 className="text-lg font-bold leading-snug">Olá, {userName}!</h2>
                        <p className="text-xs text-purple-200 mt-0.5">Tudo monitorado</p>
                    </div>

                    {/* Banner de Monitoramento */}
                    <div className="bg-white/10 rounded-2xl p-3.5 mb-6 border border-white/15">
                        <h3 className="text-xs font-bold">Monitoramento em segundo plano</h3>
                        <p className="text-xs text-purple-200 mt-0.5">Gerencie a detecção de sons.</p>
                    </div>

                    {/* Opções do Menu */}
                    <nav className="flex flex-col gap-1.5 text-sm font-medium">
                        {navItems.map((item) => {
                            const IconComponent = item.icon;
                            const isActive = activePage === item.id;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        item.onClick();
                                    }}
                                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                                        isActive
                                            ? 'bg-white/20 text-white font-semibold shadow-2xs'
                                            : 'text-purple-100 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <IconComponent size={18} strokeWidth={2} className="shrink-0" />
                                        <span>{item.label}</span>
                                    </span>

                                    {item.badge !== undefined && (
                                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-gray-900">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Botão de Sair da Conta */}
                <button
                    type="button"
                    onClick={() => {
                        onClose();
                        onOpenLogoutModal();
                    }}
                    className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-red-200 hover:text-white hover:bg-red-500/20 font-semibold text-sm text-left transition-colors cursor-pointer"
                >
                    <LogOut size={18} strokeWidth={2} className="shrink-0" />
                    <span>Sair da conta</span>
                </button>
            </aside>
        </div>
    );
}