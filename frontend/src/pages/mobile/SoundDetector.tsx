import type { MonitoramentoAudio } from '../../hooks/useMonitoramentoAudio.js';
import { traduzirSom, getIconeSom } from '../../services/sons';
import { BottomNav } from '../../components/BottomNav';
import { ChevronLeft, Pause, Play, Volume2 } from 'lucide-react';

interface DetectarSonsProps {
    onBack?: () => void;
    onNavigate?: (tab: string) => void;
    monitoramento: MonitoramentoAudio;
    pronto: boolean;
}

export const SoundDetector = ({
                                  onBack,
                                  onNavigate,
                                  monitoramento,
                                  pronto
                              }: DetectarSonsProps) => {
    const isMonitoring = monitoramento.ativo;

    const detectedSounds = (Array.isArray(monitoramento.resultados) ? monitoramento.resultados : []).map(
        (item) => ({
            id: item.indice,
            title: traduzirSom(item.classe),
            confidence: Math.round(item.pontuacao * 100),
            time: '',
            icon: getIconeSom(item.classe),
            isAlarm: false
        })
    );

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
                            {isMonitoring ? 'Em tempo real' : 'Monitoramento pausado'}
                        </span>
                    </div>

                    <div className="w-8" />
                </div>

                {/* Card de controle */}
                <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 mb-4">
                    <div className="flex justify-between items-start gap-2 mb-3">
                        <div>
                            <h2 className="text-xs font-bold text-gray-800">Monitoramento de sons</h2>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                Mantenha o aplicativo aberto para detectar sons.
                            </p>
                        </div>
                        <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shrink-0 ${
                                isMonitoring
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                        >
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                    isMonitoring ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                                }`}
                            />
                            {isMonitoring ? 'Ativo' : 'Pausado'}
                        </span>
                    </div>

                    {monitoramento.erro && (
                        <p role="alert" className="text-xs text-red-600 mb-2.5">
                            {monitoramento.erro}
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={!pronto && !isMonitoring}
                        onClick={() => (isMonitoring ? void monitoramento.parar() : monitoramento.iniciar())}
                        className={`w-full py-3 rounded-xl font-bold text-xs border cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                            isMonitoring
                                ? 'bg-[#F3EFFA] hover:bg-[#E7DDF8] border-purple-200 text-[#5D4A88]'
                                : 'bg-[#5D4A88] hover:bg-[#4C3B78] text-white border-transparent shadow-sm'
                        } disabled:opacity-50`}
                    >
                        {isMonitoring ? (
                            <>
                                <Pause size={15} strokeWidth={2.3} />
                                <span>Pausar monitoramento</span>
                            </>
                        ) : (
                            <>
                                <Play size={15} strokeWidth={2.3} />
                                <span>Iniciar monitoramento</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Resultados em tempo real em cards individuais */}
                <div className="flex flex-col gap-2.5">
                    {detectedSounds.length === 0 ? (
                        <div className="bg-white/70 border border-dashed border-purple-100 rounded-2xl py-8 px-4 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 rounded-full bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center mb-2">
                                <Volume2 size={18} strokeWidth={1.8} />
                            </div>
                            <p className="text-xs font-medium text-gray-500">
                                Nenhum som identificado no momento.
                            </p>
                            <span className="text-[11px] text-gray-400 mt-0.5">
                                Os sons detectados aparecerão aqui em tempo real.
                            </span>
                        </div>
                    ) : (
                        detectedSounds.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-[20px] p-3.5 shadow-xs border border-gray-100 flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div
                                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            item.isAlarm
                                                ? 'bg-red-50 text-red-600'
                                                : 'bg-[#F3EFFA] text-[#5D4A88]'
                                        }`}
                                    >
                                        {item.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs font-bold text-gray-800 truncate">
                                            {item.title}
                                        </h3>
                                        <span className="text-[11px] text-gray-400">
                                            Confiança: {item.confidence}%
                                        </span>
                                    </div>
                                </div>
                                {item.time && (
                                    <span className="text-[11px] text-gray-400 font-medium shrink-0">
                                        {item.time}
                                    </span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <BottomNav activeTab="detectar" onNavigate={onNavigate} />
        </div>
    );
};