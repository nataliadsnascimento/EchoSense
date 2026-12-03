import type { MonitoramentoAudio } from '../../hooks/useMonitoramentoAudio.js';
import type { EventoSonoroResponse } from '../../services/eventosSonoros';
import {
    Home as HomeIcon,
    Clock,
    Search,
    Bell,
    User,
    Briefcase,
    MapPin,
    Pause,
    Play,
    ChevronRight,
    Volume2,
    RefreshCw
} from 'lucide-react';

interface HomeProps {
    ambiente: string;
    monitoramento: MonitoramentoAudio;
    eventos: EventoSonoroResponse[];
    onConfigurarAmbiente: () => void;
    pronto: boolean;
    userName?: string;
    pendentesSincronizacao?: number;
    onOpenSidebar: () => void;
    onNavigateToDetect: () => void;
    onNavigateToHistory?: () => void;
    onNavigate?: (tab: string) => void;
}

export function Home({
                         userName = 'Usuário',
                         onOpenSidebar,
                         onNavigateToDetect,
                         onNavigateToHistory,
                         onNavigate,
                         ambiente,
                         monitoramento,
                         eventos,
                         onConfigurarAmbiente,
                         pronto,
                         pendentesSincronizacao = 0
                     }: HomeProps) {
    const isMonitoring = monitoramento.ativo;

    const alertsData = (Array.isArray(eventos) ? eventos : [])
        .filter((e) => e?.ambiente?.nomeAmbiente === ambiente)
        .slice(0, 5)
        .map((e) => ({
            id: e.id,
            title: e.tipoSom?.nomeSom ?? 'Som detectado',
            time: new Date(e.dataHora).toLocaleString('pt-BR')
        }));

    const renderIconeAmbiente = () => {
        const normalizado = ambiente.trim().toLowerCase();

        if (normalizado === 'casa' || normalizado === 'em casa') {
            return <HomeIcon size={18} strokeWidth={2} />;
        }
        if (normalizado === 'trabalho') {
            return <Briefcase size={18} strokeWidth={2} />;
        }
        return <MapPin size={18} strokeWidth={2} />;
    };

    return (
        <div className="flex-1 bg-[#F8F7FA] flex flex-col font-sans relative overflow-hidden">
            <div className="w-full h-7 bg-[#4C3B78] shrink-0" />

            <div className="flex-1 p-4 pb-24 overflow-y-auto">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between mb-5 mt-2">
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        className="p-1.5 rounded-xl text-gray-700 hover:text-[#5D4A88] hover:bg-purple-50 transition-colors cursor-pointer"
                        aria-label="Abrir menu"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <h1 className="text-lg font-bold text-[#5D4A88] tracking-tight">EchoSense</h1>
                    <div className="w-8" />
                </div>

                {/* Saudação */}
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-full bg-[#EEE8FC] flex items-center justify-center text-[#5D4A88]">
                        <User size={20} strokeWidth={2} />
                    </div>
                    <div>
                        <span className="text-[11px] text-gray-400 font-semibold block uppercase tracking-wider">
                            Olá,
                        </span>
                        <h2 className="text-base font-bold text-gray-800 leading-snug">
                            {userName}
                        </h2>
                    </div>
                </div>

                {/* Card Ambiente Atual */}
                <div className="bg-white rounded-[20px] p-3.5 shadow-sm border border-gray-100 mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] flex items-center justify-center text-[#5D4A88]">
                            {renderIconeAmbiente()}
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block">
                                Ambiente atual
                            </span>
                            <p className="text-xs font-bold text-gray-800 capitalize">{ambiente}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onConfigurarAmbiente}
                        className="inline-flex items-center gap-0.5 text-xs font-bold text-[#5D4A88] hover:underline cursor-pointer"
                    >
                        Trocar ambiente
                        <ChevronRight size={15} strokeWidth={2.2} />
                    </button>
                </div>

                {/* Card Sincronização */}
                <div className="bg-white rounded-[20px] p-3.5 shadow-sm border border-gray-100 mb-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                        <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                pendentesSincronizacao > 0
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-[#F3EFFA] text-[#5D4A88]'
                            }`}
                        >
                            <RefreshCw size={18} strokeWidth={2} />
                        </div>
                        <div className="min-w-0">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block">
                                Sincronização
                            </span>
                            <p className="text-xs font-bold text-gray-800 truncate">
                                {pendentesSincronizacao > 0
                                    ? `${pendentesSincronizacao} ${pendentesSincronizacao === 1 ? 'evento pendente' : 'eventos pendentes'}`
                                    : 'Tudo sincronizado'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onNavigate?.('sincronizacao-offline')}
                        className="inline-flex items-center gap-0.5 text-xs font-bold text-[#5D4A88] hover:underline shrink-0 cursor-pointer"
                    >
                        Ver sincronização
                        <ChevronRight size={15} strokeWidth={2.2} />
                    </button>
                </div>

                {/* Card Monitoramento */}
                <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 mb-5">
                    <div className="flex justify-between items-start gap-2 mb-3">
                        <div>
                            <h3 className="text-xs font-bold text-gray-800">Monitoramento de sons</h3>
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

                    {!pronto && !isMonitoring && (
                        <p className="text-xs text-gray-500 mb-2.5">
                            Aguardando configuração do ambiente.
                        </p>
                    )}

                    {!isMonitoring && (
                        <p className="text-[11px] text-gray-400 mb-3">
                            O monitoramento está pausado. Você não receberá alertas visuais até retomar o serviço.
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={() => (isMonitoring ? void monitoramento.parar() : monitoramento.iniciar())}
                        disabled={!pronto && !isMonitoring}
                        className={`w-full py-3 rounded-xl font-bold text-xs border cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                            isMonitoring
                                ? 'bg-[#F3EFFA] hover:bg-[#E7DDF8] border-purple-200 text-[#5D4A88]'
                                : 'bg-[#5D4A88] hover:bg-[#4C3B78] text-white border-transparent shadow-sm'
                        }`}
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

                {/* Últimos alertas */}
                <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-bold text-gray-800">Últimos alertas</h3>
                    <button
                        type="button"
                        onClick={onNavigateToHistory}
                        className="text-[11px] font-bold text-[#5D4A88] hover:underline cursor-pointer"
                    >
                        Ver todos
                    </button>
                </div>

                <div className="flex flex-col gap-2">
                    {alertsData.length === 0 ? (
                        <div className="bg-white/70 border border-dashed border-purple-100 rounded-2xl py-8 px-4 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 rounded-full bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center mb-2">
                                <Bell size={18} strokeWidth={1.8} />
                            </div>
                            <p className="text-xs font-medium text-gray-500">
                                Nenhum evento registrado neste ambiente.
                            </p>
                            <span className="text-[11px] text-gray-400 mt-0.5">
                                Os sons detectados aparecerão aqui em tempo real.
                            </span>
                        </div>
                    ) : (
                        alertsData.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex items-center gap-3"
                            >
                                <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] flex items-center justify-center text-[#5D4A88] shrink-0">
                                    <Volume2 size={18} strokeWidth={2} />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-gray-800 truncate">{item.title}</h4>
                                    <span className="text-[10px] text-gray-400">{item.time}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Navegação Inferior */}
            <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-purple-50 grid grid-cols-5 items-center justify-items-center px-1 z-20 shadow-md">
                <button
                    type="button"
                    onClick={() => onNavigate?.('inicio')}
                    className="flex flex-col items-center gap-0.5 cursor-pointer"
                >
                    <div className="bg-[#EEE8FC] px-3.5 py-1 rounded-full flex items-center justify-center">
                        <HomeIcon size={18} className="text-[#5C3C92]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#5C3C92]">Início</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onNavigateToHistory?.();
                        onNavigate?.('historico');
                    }}
                    className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-[#5C3C92] cursor-pointer"
                >
                    <Clock size={20} />
                    <span className="text-[10px] font-medium">Histórico</span>
                </button>
                <button
                    type="button"
                    onClick={onNavigateToDetect}
                    className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-[#5C3C92] cursor-pointer"
                >
                    <Search size={20} />
                    <span className="text-[10px] font-medium">Detectar</span>
                </button>
                <button
                    type="button"
                    onClick={() => onNavigate?.('alertas')}
                    className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-[#5C3C92] cursor-pointer"
                >
                    <Bell size={20} />
                    <span className="text-[10px] font-medium">Alertas</span>
                </button>
                <button
                    type="button"
                    onClick={() => onNavigate?.('perfil')}
                    className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-[#5C3C92] cursor-pointer"
                >
                    <User size={20} />
                    <span className="text-[10px] font-medium">Perfil</span>
                </button>
            </nav>
        </div>
    );
}