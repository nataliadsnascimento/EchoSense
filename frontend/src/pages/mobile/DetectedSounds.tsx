import type { ReactNode } from 'react';
import { BottomNav } from '../../components/BottomNav';
import { ChevronLeft, Bell } from 'lucide-react';

export interface SoundItem {
    id: number | string;
    name: string;
    confidence: string;
    time: string;
    icon: ReactNode;
}

interface DetectedSoundsProps {
    onBack: () => void;
    onSelectAlert: (item: SoundItem) => void;
    onNavigate?: (tab: string) => void;
    soundsList?: SoundItem[];
}

export function DetectedSounds({
                                   onBack,
                                   onSelectAlert,
                                   onNavigate,
                                   soundsList = []
                               }: DetectedSoundsProps) {
    const displaySounds = Array.isArray(soundsList) ? soundsList : [];

    return (
        <div className="flex-1 bg-[#F8F7FA] flex flex-col font-sans relative overflow-hidden">
            <div className="w-full h-7 bg-[#4C3B78] shrink-0" />

            <div className="flex-1 p-4 pb-24 overflow-y-auto">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between mb-5 mt-2">
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label="Voltar"
                        className="p-1.5 rounded-xl text-gray-700 hover:text-[#5D4A88] hover:bg-purple-50 transition-colors cursor-pointer"
                    >
                        <ChevronLeft size={22} strokeWidth={2.2} />
                    </button>

                    <div className="text-center">
                        <h1 className="text-lg font-bold text-[#5D4A88] tracking-tight leading-tight">
                            Sons detectados
                        </h1>
                        <span className="text-[11px] text-gray-400">
                            Eventos registrados
                        </span>
                    </div>

                    <div className="w-8" />
                </div>

                {/* Lista / Estado vazio */}
                <div className="flex flex-col gap-2.5">
                    {displaySounds.length === 0 ? (
                        <div className="bg-white/70 border border-dashed border-purple-100 rounded-2xl py-8 px-4 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 rounded-full bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center mb-2">
                                <Bell size={18} strokeWidth={1.8} />
                            </div>
                            <p className="text-xs font-medium text-gray-500">
                                Nenhum evento registrado.
                            </p>
                            <span className="text-[11px] text-gray-400 mt-0.5">
                                Os sons detectados aparecerão aqui em tempo real.
                            </span>
                        </div>
                    ) : (
                        displaySounds.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onSelectAlert(item)}
                                className="w-full bg-white rounded-[20px] p-3.5 shadow-xs border border-gray-100 flex items-center justify-between gap-3 text-left hover:bg-purple-50/40 transition-colors cursor-pointer"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] flex items-center justify-center text-[#5D4A88] shrink-0">
                                        {item.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs font-bold text-gray-800 truncate">
                                            {item.name}
                                        </h3>
                                        <span className="text-[11px] text-gray-400">
                                            Confiança: {item.confidence}
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[11px] text-gray-400 font-medium shrink-0">
                                    {item.time}
                                </span>
                            </button>
                        ))
                    )}
                </div>
            </div>

            <BottomNav activeTab="alertas" onNavigate={onNavigate} />
        </div>
    );
}