import { useState } from 'react';
import type { MonitoramentoAudio } from '../../hooks/useMonitoramentoAudio.js';
import { SidebarDesktop } from '../../components/SidebarDesktop';
import { traduzirSom, getIconeSom } from '../../services/sons';

import {
    Bell,
    ShieldCheck,
    RefreshCw,
    ChevronRight,
    Filter,
    ArrowUpRight,
    Activity,
    AudioWaveform,
    Home as HomeIcon,
    Menu,
    Check,
    X
} from 'lucide-react';

interface AlertItem {
    id: string;
    sound: string;
    time: string;
    confidence: string;
    level: 'Alto' | 'Médio' | 'Crítico' | 'Baixo' | 'Não classificado';
    isNew?: boolean;
}

interface HomeDesktopProps {
    monitoramento: MonitoramentoAudio;
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    onChangeEnvironment: (ambiente: string) => void;
    deviceCount?: number;
    alerts?: AlertItem[];
    frequentSounds?: {
        name: string;
        percentage: number;
        color: string;
    }[];
    onNavigate?: (tab: string) => void;
    onNavigateToHistory: () => void;
    onNavigateToDetect: () => void;
    onNavigateToAdvancedAnalysis: () => void;
    onLogout: () => void;
}

export function HomeDesktop({
    userName,
    userEmail,
    currentEnvironment = 'Casa',
    monitoramento,
    onChangeEnvironment,
    deviceCount,
    alerts = [],
    frequentSounds = [],
    onNavigate,
    onNavigateToHistory,
    onNavigateToDetect,
    onNavigateToAdvancedAnalysis,
    onLogout
}: HomeDesktopProps) {

    const firstName =
        (userName.trim() || 'Usuário').split(' ')[0];

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);

    const [isEnvironmentModalOpen, setIsEnvironmentModalOpen] =
        useState(false);

    const activeEnvironment = currentEnvironment;

    const availableEnvironments = Array.from(
        new Set([
            'Casa',
            'Trabalho',
            'Beco da fachada',
            'Escritório',
            currentEnvironment
        ])
    );

    // Monitoramento conectado à YAMNet

    const isDetecting = monitoramento.ativo;

    const iniciando =
        isDetecting && monitoramento.resultados.length === 0;

    const statusDeteccao = iniciando
        ? 'Iniciando detecção...'
        : isDetecting
            ? 'Detecção ativa'
            : 'Detecção pausada';

    const alternarMonitoramento = () => {
        if (isDetecting) {
            void monitoramento.parar();
        } else {
            monitoramento.iniciar();
        }
    };

    return (
        <div className="flex h-screen bg-[#070614] text-white overflow-hidden font-sans relative">

            {/* Menu lateral */}

            {isSidebarOpen && (
                <div className="absolute inset-y-0 left-0 z-50 flex shadow-2xl transition-all duration-300">

                    <SidebarDesktop
                        activeTab="inicio"
                        userName={userName}
                        userEmail={userEmail}
                        onNavigate={(tab) => {
                            setIsSidebarOpen(false);
                            onNavigate?.(tab);
                        }}
                        onNavigateToHistory={onNavigateToHistory}
                        onNavigateToDetect={onNavigateToDetect}
                        onLogout={onLogout}
                    />

                    <div
                        className="fixed inset-0 bg-black/50 z-[-1]"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                </div>
            )}

            {/* Modal de ambientes */}

            {isEnvironmentModalOpen && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">

                    <div className="bg-[#111029] border border-white/10 w-full max-w-md rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">

                        <div className="flex justify-between items-center mb-6">

                            <div>
                                <h3 className="text-lg font-bold">
                                    Selecionar ambiente
                                </h3>

                                <p className="text-xs text-purple-300/60 mt-0.5">
                                    Escolha o local que deseja monitorar
                                </p>
                            </div>

                            <button
                                onClick={() => setIsEnvironmentModalOpen(false)}
                                className="bg-white/5 hover:bg-white/10 p-2 rounded-xl text-purple-300 transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-3 mb-6">

                            {availableEnvironments.map((env) => {

                                const isSelected =
                                    env === activeEnvironment;

                                return (
                                    <button
                                        type="button"
                                        key={env}
                                        onClick={() => {
                                            onChangeEnvironment(env);
                                            setIsEnvironmentModalOpen(false);
                                        }}
                                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                                            isSelected
                                                ? 'bg-purple-600/20 border-purple-500/50 shadow-lg shadow-purple-600/10'
                                                : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]'
                                        }`}
                                    >

                                        <div className="flex items-center gap-3">

                                            <div
                                                className={`p-2.5 rounded-xl ${
                                                    isSelected
                                                        ? 'bg-purple-600 text-white'
                                                        : 'bg-purple-600/20 text-purple-300'
                                                }`}
                                            >
                                                <HomeIcon size={18} />
                                            </div>

                                            <div className="text-left">
                                                <h4 className="font-semibold text-sm">
                                                    {env}
                                                </h4>

                                                <span className="text-[11px] text-purple-300/60">
                                                    Ambiente disponível
                                                </span>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center">
                                                <Check size={14} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => setIsEnvironmentModalOpen(false)}
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs py-3 rounded-xl transition-colors cursor-pointer shadow-lg shadow-purple-600/30"
                        >
                            Confirmar
                        </button>
                    </div>
                </div>
            )}

            <main className="flex-1 p-8 overflow-y-auto">

                {/* Cabeçalho */}

                <header className="flex justify-between items-center mb-8">

                    <div className="flex items-center gap-4">

                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="bg-[#111029] border border-white/5 p-3 rounded-2xl text-purple-300 hover:text-white transition-colors cursor-pointer"
                            title="Abrir menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                Olá, {userName || 'Usuário'}! 👋
                            </h1>

                            <p className="text-xs text-purple-300/70 mt-1">
                                {iniciando
                                    ? 'Preparando o monitoramento.'
                                    : isDetecting
                                        ? 'Monitorando os sons do ambiente.'
                                        : 'Monitoramento pausado.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">

                        <div className="bg-[#111029] border border-white/5 px-4 py-2 rounded-2xl flex items-center gap-3 text-xs shadow-md">

                            <HomeIcon
                                size={16}
                                className="text-purple-400"
                            />

                            <div>
                                <span className="text-[10px] text-purple-300/60 block">
                                    Ambiente atual
                                </span>

                                <span className="font-semibold">
                                    {activeEnvironment}
                                </span>
                            </div>
                        </div>

                        {/* Notificações */}

                        <button
                            onClick={() => onNavigate?.('alertas')}
                            className="bg-[#111029] border border-white/5 p-3 rounded-2xl text-purple-300 hover:text-white transition-colors relative cursor-pointer"
                            title="Ver alertas"
                        >
                            <Bell size={18} />

                            {alerts.some((alert) => alert.isNew) && (
                                <span className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full" />
                            )}
                        </button>

                        {/* Perfil */}

                        <button
                            type="button"
                            onClick={() => onNavigate?.('perfil')}
                            title="Abrir meu perfil"
                            className="bg-[#111029] hover:bg-[#191738] border border-white/5 px-3 py-1.5 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer"
                        >
                            <div className="w-8 h-8 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center font-bold text-xs">
                                {firstName.charAt(0)}
                            </div>

                            <span className="text-xs font-semibold pr-2">
                                {firstName}
                            </span>
                        </button>
                    </div>
                </header>

                {/* Abas de navegação */}

                <div className="flex items-center gap-8 border-b border-white/10 mb-8">

                    <button className="pb-3 text-sm font-semibold text-purple-400 transition-all relative">
                        Painel geral

                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full" />
                    </button>

                    <button
                        onClick={onNavigateToAdvancedAnalysis}
                        className="pb-3 text-sm font-semibold text-purple-300/50 hover:text-purple-200 transition-all cursor-pointer relative"
                    >
                        Análise avançada
                    </button>
                </div>

                {/* Grid superior */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                    {/* Detector integrado */}

                    <div className="lg:col-span-2 bg-gradient-to-br from-[#111029] to-[#1c1a3a] p-6 rounded-3xl border border-white/5 relative overflow-hidden shadow-xl flex flex-col justify-between">

                        <div className="flex justify-between items-start mb-4">

                            <div>
                                <h2 className="text-base font-bold">
                                    {statusDeteccao}
                                </h2>

                                <p className="text-xs text-purple-300/70">
                                    Ambiente selecionado: {activeEnvironment}
                                </p>
                            </div>

                            <span
                                className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 border ${
                                    iniciando
                                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        : isDetecting
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                            : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                                }`}
                            >

                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        iniciando
                                            ? 'bg-amber-400 animate-pulse'
                                            : isDetecting
                                                ? 'bg-emerald-400 animate-pulse'
                                                : 'bg-gray-400'
                                    }`}
                                />

                                {iniciando
                                    ? 'Iniciando...'
                                    : isDetecting
                                        ? 'Ouvindo agora'
                                        : 'Pausado'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-6 my-2">

                            {/* Animação do detector */}

                            <div className="flex flex-col items-center justify-center relative py-2">

                                <div className="relative w-40 h-40 flex items-center justify-center">

                                    <div
                                        className={`absolute inset-0 rounded-full border-[5px] transition-all duration-700 ${
                                            isDetecting
                                                ? 'border-purple-400/60 scale-100 animate-pulse'
                                                : 'border-white/5 scale-95'
                                        }`}
                                    />

                                    <div
                                        className={`absolute inset-3 rounded-full border-[8px] transition-all duration-500 ${
                                            isDetecting
                                                ? 'border-purple-600/80'
                                                : 'border-white/10'
                                        }`}
                                    />

                                    <div
                                        className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 relative z-10 ${
                                            isDetecting
                                                ? 'bg-purple-600 text-white shadow-purple-600/40'
                                                : 'bg-[#1a183b] text-purple-300/40'
                                        }`}
                                    >
                                        <AudioWaveform size={30} />
                                    </div>
                                </div>
                            </div>

                            {/* Resultados reais da IA */}

                            <div className="bg-[#16152e] border border-white/5 p-4 rounded-2xl">

                                <h3 className="text-xs font-bold mb-3">
                                    Resultados da IA
                                </h3>

                                {isDetecting && monitoramento.resultados.length > 0 ? (

                                    <div className="space-y-2">

                                        {monitoramento.resultados.map((som) => (
                                            <div key={som.indice}>

                                                <div className="flex justify-between gap-2 text-xs text-purple-200 mb-1">

                                                    <span className="flex items-center gap-2">
                                                        <span aria-hidden="true">
                                                            {getIconeSom(som.classe)}
                                                        </span>

                                                        {traduzirSom(som.classe)}
                                                    </span>

                                                    <span>
                                                        {(som.pontuacao * 100).toFixed(1)}%
                                                    </span>
                                                </div>

                                                <div className="w-full h-1.5 bg-white/10 rounded-lg overflow-hidden">

                                                    <div
                                                        className="h-full bg-purple-500 transition-all duration-300"
                                                        style={{
                                                            width: `${Math.max(
                                                                0,
                                                                Math.min(
                                                                    100,
                                                                    som.pontuacao * 100
                                                                )
                                                            )}%`
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                ) : (
                                    <p className="text-xs text-purple-300/70">
                                        {iniciando
                                            ? 'Aguardando os primeiros resultados...'
                                            : 'Inicie a detecção para visualizar os sons.'}
                                    </p>
                                )}

                                <p className="text-[10px] text-purple-300/50 mt-3">
                                    Classificações instantâneas da IA.
                                </p>
                            </div>
                        </div>

                        {/* Erros */}

                        {monitoramento.erro && (
                            <p
                                role="alert"
                                className="text-xs text-rose-400 mt-3"
                            >
                                {monitoramento.erro}
                            </p>
                        )}

                        {/* Botões de monitoramento */}

                        <div className="flex gap-3 mt-4">

                            <button
                                onClick={alternarMonitoramento}
                                className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-lg ${
                                    isDetecting
                                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                                        : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/30'
                                }`}
                            >
                                {isDetecting
                                    ? 'Parar detecção'
                                    : 'Iniciar detecção'}
                            </button>

                            <button
                                onClick={onNavigateToDetect}
                                className="bg-white/5 hover:bg-white/10 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer border border-white/5 flex items-center gap-2"
                            >
                                Tela cheia
                                <ArrowUpRight size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Ambiente e sincronização */}

                    <div className="flex flex-col gap-6">

                        <div className="bg-[#111029] p-6 rounded-3xl border border-white/5 shadow-xl">

                            <div className="flex justify-between items-center mb-4">

                                <span className="text-xs font-bold text-purple-300/60 uppercase">
                                    Ambiente atual
                                </span>

                                <span className="bg-white/5 text-purple-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                    {iniciando
                                        ? 'Iniciando'
                                        : isDetecting
                                            ? 'Monitorando'
                                            : 'Pausado'}
                                </span>
                            </div>

                            <div className="flex items-center gap-3 mb-4">

                                <div className="bg-purple-600/20 p-3 rounded-2xl text-purple-300">
                                    <HomeIcon size={20} />
                                </div>

                                <div>
                                    <h4 className="font-bold text-sm">
                                        {activeEnvironment}
                                    </h4>

                                    <span className="text-[11px] text-purple-300/60">
                                        {deviceCount === undefined
                                            ? 'Dispositivos não consultados'
                                            : `${deviceCount} dispositivos conectados`}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => setIsEnvironmentModalOpen(true)}
                                className="w-full flex justify-between items-center text-xs text-purple-300 hover:text-white pt-3 border-t border-white/5 transition-colors cursor-pointer"
                            >
                                <span>Trocar ambiente</span>

                                <ChevronRight size={16} />
                            </button>
                        </div>

                        <div className="bg-[#111029] p-6 rounded-3xl border border-white/5 shadow-xl flex-1 flex flex-col justify-between">

                            <div className="flex justify-between items-start">

                                <div className="bg-purple-600/20 p-3 rounded-2xl text-purple-300 mb-2">
                                    <ShieldCheck size={20} />
                                </div>

                                <span className="text-[10px] text-purple-300/50">
                                    Status não consultado
                                </span>
                            </div>

                            <div>
                                <h4 className="font-bold text-sm mb-1">
                                    Sincronização
                                </h4>

                                <p className="text-[11px] text-purple-300/60">
                                    Consulte a tela de sincronização para verificar os eventos.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => onNavigate?.('sincronizacao-offline')}
                                className="flex items-center gap-2 text-xs text-purple-400 hover:text-purple-300 font-semibold mt-4 transition-colors cursor-pointer"
                            >
                                <RefreshCw size={14} />
                                Ver sincronização
                            </button>
                        </div>
                    </div>
                </div>

                {/* Grid inferior */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Últimas detecções */}

                    <div className="lg:col-span-2 bg-[#111029] p-6 rounded-3xl border border-white/5 shadow-xl">

                        <div className="flex justify-between items-center mb-6">

                            <div>
                                <h3 className="font-bold text-sm">
                                    Últimas detecções
                                </h3>

                                <p className="text-[11px] text-purple-300/60">
                                    {alerts.length} alertas disponíveis
                                </p>
                            </div>

                            <div className="flex gap-2">

                                <button
                                    disabled
                                    title="Filtro ainda não integrado"
                                    className="bg-white/5 text-purple-200/50 px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-1.5 text-xs cursor-not-allowed"
                                >
                                    <Filter size={14} />
                                    Filtrar
                                </button>

                                <button
                                    onClick={onNavigateToHistory}
                                    className="bg-white/5 hover:bg-white/10 text-xs text-purple-200 px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    Ver histórico
                                    <ArrowUpRight size={14} />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full text-left border-collapse">

                                <thead>
                                    <tr className="border-b border-white/5 text-[10px] uppercase font-bold text-purple-300/40">

                                        <th className="pb-3 font-medium">
                                            Som detectado
                                        </th>

                                        <th className="pb-3 font-medium">
                                            Data e hora
                                        </th>

                                        <th className="pb-3 font-medium">
                                            Confiança
                                        </th>

                                        <th className="pb-3 font-medium">
                                            Nível
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/5 text-xs">

                                    {alerts.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="py-6 text-center text-purple-300/60"
                                            >
                                                Nenhum alerta registrado nesta tela.
                                            </td>
                                        </tr>
                                    )}

                                    {alerts.map((alert) => {

                                        let badgeColor =
                                            'bg-purple-500/20 text-purple-300';

                                        if (alert.level === 'Crítico') {
                                            badgeColor =
                                                'bg-rose-500/20 text-rose-400';
                                        }

                                        if (alert.level === 'Alto') {
                                            badgeColor =
                                                'bg-amber-500/20 text-amber-400';
                                        }

                                        if (alert.level === 'Baixo') {
                                            badgeColor =
                                                'bg-emerald-500/20 text-emerald-400';
                                        }

                                        return (
                                            <tr
                                                key={alert.id}
                                                className="hover:bg-white/[0.02] transition-colors group"
                                            >

                                                <td className="py-3.5 flex items-center gap-2 font-semibold">

                                                    <span className="w-7 h-7 rounded-lg bg-purple-600/10 flex items-center justify-center text-purple-300">
                                                        <Activity size={14} />
                                                    </span>

                                                    {alert.sound}

                                                    {alert.isNew && (
                                                        <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                                                            NOVO
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3.5 text-purple-300/70">
                                                    {alert.time}
                                                </td>

                                                <td className="py-3.5 font-medium">
                                                    {alert.confidence}
                                                </td>

                                                <td className="py-3.5">

                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}
                                                    >
                                                        {alert.level}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Sons mais frequentes */}

                    <div className="bg-[#111029] p-6 rounded-3xl border border-white/5 shadow-xl flex flex-col justify-between">

                        <div>
                            <h3 className="font-bold text-sm mb-4">
                                Sons mais frequentes
                            </h3>

                            <div className="flex flex-col gap-4">

                                {frequentSounds.length === 0 && (
                                    <p className="text-xs text-purple-300/60">
                                        Ainda não há dados de frequência.
                                    </p>
                                )}

                                {frequentSounds.map((item) => (
                                    <div key={item.name}>

                                        <div className="flex justify-between text-xs mb-1.5">

                                            <span className="font-medium">
                                                {item.name}
                                            </span>

                                            <span className="font-bold text-purple-300">
                                                {item.percentage}%
                                            </span>
                                        </div>

                                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">

                                            <div
                                                className={`h-full rounded-full ${item.color}`}
                                                style={{
                                                    width: `${Math.max(
                                                        0,
                                                        Math.min(
                                                            100,
                                                            item.percentage
                                                        )
                                                    )}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-purple-300/50">

                            <span>Estatísticas de alertas</span>

                            <span>
                                {frequentSounds.length
                                    ? 'Dados disponíveis'
                                    : 'Aguardando dados'}
                            </span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}