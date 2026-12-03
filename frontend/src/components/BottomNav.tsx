import {
    Home as HomeIcon,
    Clock,
    Search,
    Bell,
    User
} from 'lucide-react';

export type MobileNavTab = 'inicio' | 'historico' | 'detectar' | 'alertas' | 'perfil';

interface BottomNavProps {
    activeTab: MobileNavTab;
    onNavigate?: (tab: string) => void;
}

export function BottomNav({ activeTab, onNavigate }: BottomNavProps) {
    const items: Array<{
        id: MobileNavTab;
        label: string;
        Icon: typeof HomeIcon;
    }> = [
        { id: 'inicio', label: 'Início', Icon: HomeIcon },
        { id: 'historico', label: 'Histórico', Icon: Clock },
        { id: 'detectar', label: 'Detectar', Icon: Search },
        { id: 'alertas', label: 'Alertas', Icon: Bell },
        { id: 'perfil', label: 'Perfil', Icon: User }
    ];

    return (
        <nav
            aria-label="Navegação principal"
            className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-purple-50 grid grid-cols-5 items-center justify-items-center px-1 z-20 shadow-md"
        >
            {items.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;

                return (
                    <button
                        key={id}
                        type="button"
                        onClick={() => onNavigate?.(id)}
                        className={`flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                            isActive ? '' : 'text-gray-400 hover:text-[#5C3C92]'
                        }`}
                    >
                        {isActive ? (
                            <div className="bg-[#EEE8FC] px-3.5 py-1 rounded-full flex items-center justify-center">
                                <Icon size={18} className="text-[#5C3C92]" />
                            </div>
                        ) : (
                            <Icon size={20} />
                        )}
                        <span
                            className={`text-[10px] ${
                                isActive ? 'font-bold text-[#5C3C92]' : 'font-medium'
                            }`}
                        >
                            {label}
                        </span>
                    </button>
                );
            })}
        </nav>
    );
}