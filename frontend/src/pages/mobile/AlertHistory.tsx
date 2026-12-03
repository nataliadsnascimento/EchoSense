import type React from 'react';
import type { EventoSonoroResponse } from '../../services/eventosSonoros';
import { getIconeSom } from '../../services/sons';
import { BottomNav } from '../../components/BottomNav';
import {
    ChevronLeft,
    SlidersHorizontal,
    Bell
} from 'lucide-react';

interface HistoricoAlertasProps {
    onBack?: () => void;
    onOpenFilter?: () => void;
    onNavigate?: (tab: string) => void;
    onSelectAlert?: (alerta: EventoSonoroResponse) => void;
    eventos?: EventoSonoroResponse[];
}

export const AlertHistory: React.FC<HistoricoAlertasProps> = ({
                                                                  onBack,
                                                                  onOpenFilter,
                                                                  onNavigate,
                                                                  onSelectAlert,
                                                                  eventos = []
                                                              }) => {
    const historyGroups = (Array.isArray(eventos) ? eventos : []).map((evento) => ({
        id: evento.id,
        title: evento.tipoSom?.nomeSom ?? 'Som detectado',
        detections: 1,
        time: new Date(evento.dataHora).toLocaleString('pt-BR'),
        confidence: Math.round(evento.confianca),
        icon: getIconeSom(evento.tipoSom?.nomeSom ?? 'Som detectado'),
        evento
    }));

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

                    <h1 className="text-lg font-bold text-[#5D4A88] tracking-tight">
                        Histórico de alertas
                    </h1>

                    <button
                        type="button"
                        onClick={onOpenFilter}
                        aria-label="Filtrar alertas"
                        className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-xs flex items-center justify-center text-[#5D4A88] hover:bg-purple-50 transition-colors cursor-pointer"
                    >
                        <SlidersHorizontal size={17} strokeWidth={2} />
                    </button>
                </div>

                {/* Lista / Estado vazio */}
                <div className="flex flex-col gap-3">
                    {historyGroups.length === 0 ? (
                        <div className="bg-white/70 border border-dashed border-purple-100 rounded-2xl py-8 px-4 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 rounded-full bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center mb-2">
                                <Bell size={18} strokeWidth={1.8} />
                            </div>
                            <p className="text-xs font-medium text-gray-500">
                                Nenhum evento registrado para os filtros atuais.
                            </p>
                            <span className="text-[11px] text-gray-400 mt-0.5">
                                Os sons detectados aparecerão aqui em tempo real.
                            </span>
                        </div>
                    ) : (
                        historyGroups.map((group) => (
                            <div
                                key={group.id}
                                className="bg-white rounded-[20px] border border-gray-100 shadow-xs overflow-hidden"
                            >
                                <div className="bg-[#F3EFFA] px-3.5 py-2.5 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-[#EEE8FC] flex items-center justify-center text-[#5D4A88] shrink-0">
                                        {group.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs font-bold text-gray-800 truncate">
                                            {group.title}
                                        </h3>
                                        <span className="text-[11px] text-gray-500">
                                            {group.detections} {group.detections === 1 ? 'detecção' : 'detecções'}
                                        </span>
                                    </div>
                                </div>

                                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
                                    <div className="min-w-0">
                                        <h4 className="text-xs font-bold text-gray-800 truncate">
                                            {group.title}
                                        </h4>
                                        <span className="text-[11px] text-gray-400">
                                            Confiança: {group.confidence}%
                                        </span>
                                    </div>
                                    <span className="text-[11px] text-gray-400 font-medium shrink-0">
                                        {group.time}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onSelectAlert?.(group.evento)}
                                    className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#5D4A88] hover:bg-purple-50/40 transition-colors cursor-pointer"
                                >
                                    Ver detalhes · {group.evento.ambiente?.nomeAmbiente ?? 'Ambiente'}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <BottomNav activeTab="historico" onNavigate={onNavigate} />
        </div>
    );
};