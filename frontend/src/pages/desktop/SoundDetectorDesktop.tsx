import { useState } from 'react';
import type { MonitoramentoAudio } from '../../hooks/useMonitoramentoAudio.js';
import { SidebarDesktop } from '../../components/SidebarDesktop';
import { traduzirSom, getIconeSom } from '../../services/sons';

import {
    Home as HomeIcon,
    Menu,
    AudioWaveform
} from 'lucide-react';

interface SoundDetectorDesktopProps {
    monitoramento: MonitoramentoAudio;
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    onNavigate?: (tab: string) => void;
    onNavigateToHome: () => void;
    onNavigateToHistory: () => void;
    onNavigateToDetect?: () => void;
    onLogout: () => void;
}

export function SoundDetectorDesktop({
    userName,
    userEmail,
    currentEnvironment = 'Casa',
    monitoramento,
    onNavigate,
    onNavigateToHome,
    onNavigateToHistory,
    onLogout
}: SoundDetectorDesktopProps) {

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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

            {isSidebarOpen && (
                <div className="absolute inset-y-0 left-0 z-50 flex shadow-2xl transition-all duration-300">
                    <SidebarDesktop
                        activeTab="detectar"
                        userName={userName}
                        userEmail={userEmail}
                        onNavigate={(tab) => {
                            setIsSidebarOpen(false);
                            onNavigate?.(tab);
                        }}
                        onNavigateToHome={onNavigateToHome}
                        onNavigateToHistory={onNavigateToHistory}
                        onNavigateToDetect={() => setIsSidebarOpen(false)}
                        onLogout={onLogout}
                    />

                    <div
                        className="fixed inset-0 bg-black/50 z-[-1]"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                </div>
            )}

            <main className="flex-1 p-8 flex flex-col justify-between overflow-y-auto">

                <header className="flex justify-between items-center">
                    <div className="flex items-center gap-4">

                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="bg-[#111029] border border-white/5 p-3 rounded-2xl text-purple-300 hover:text-white transition-colors cursor-pointer"
                            title="Abrir menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div
                            onClick={onNavigateToHome}
                            className="flex items-center gap-3 cursor-pointer group"
                            title="Voltar ao início"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white text-[#070614] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                                <AudioWaveform
                                    size={22}
                                    className="text-purple-600"
                                />
                            </div>

                            <div>
                                <span className="font-bold text-base block leading-tight">
                                    EchoSense
                                </span>

                                <span className="text-[11px] text-purple-300/60 block">
                                    Sons que viram alerta
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`px-4 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors ${
                            isDetecting
                                ? 'bg-[#111029] border-purple-500/30 text-purple-200'
                                : 'bg-[#111029] border-white/10 text-purple-300/50'
                        }`}
                    >
                        <span
                            className={`w-2 h-2 rounded-full ${
                                iniciando
                                    ? 'bg-amber-400 animate-pulse'
                                    : isDetecting
                                        ? 'bg-emerald-400 animate-pulse'
                                        : 'bg-gray-500'
                            }`}
                        />

                        {statusDeteccao}
                    </div>
                </header>

                <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-16 lg:gap-28 my-auto py-8">

                    <div className="flex flex-col items-center text-center">

                        <h1 className="text-3xl font-bold mb-2">
                            {statusDeteccao}
                        </h1>

                        <div className="flex items-center gap-2 text-purple-200 text-base font-medium mb-1">
                            <HomeIcon
                                size={18}
                                className="text-purple-400"
                            />

                            <span>{currentEnvironment}</span>
                        </div>

                        <p className="text-xs text-purple-300/60 mb-12">
                            {iniciando
                                ? 'Aguardando microfone e primeiro resultado...'
                                : isDetecting
                                    ? 'Ouvindo o ambiente...'
                                    : 'Clique em iniciar para retomar o monitoramento'}
                        </p>

                        <div className="relative w-64 h-64 flex items-center justify-center">

                            <div
                                className={`absolute inset-0 rounded-full border-[6px] transition-all duration-700 ${
                                    isDetecting
                                        ? 'border-purple-400/60 scale-100 animate-pulse'
                                        : 'border-white/5 scale-95'
                                }`}
                            />

                            <div
                                className={`absolute inset-6 rounded-full border-[10px] transition-all duration-500 ${
                                    isDetecting
                                        ? 'border-purple-600/80'
                                        : 'border-white/10'
                                }`}
                            />

                            <div
                                className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${
                                    isDetecting
                                        ? 'bg-purple-600 text-white shadow-purple-600/40'
                                        : 'bg-[#1a183b] text-purple-300/40'
                                }`}
                            >
                                <AudioWaveform size={44} />
                            </div>
                        </div>
                    </div>

                    {/* Resultados reais da YAMNet */}

                    <div className="w-full max-w-sm bg-[#16152e] border border-white/5 p-7 rounded-3xl shadow-2xl">

                        <h2 className="text-base font-bold mb-6">
                            Resultados da IA
                        </h2>

                        {isDetecting && monitoramento.resultados.length > 0 ? (
                            <div className="space-y-3 mb-6">

                                {monitoramento.resultados.map((som) => (
                                    <div key={som.indice}>

                                        <div className="flex justify-between gap-2 text-xs mb-1 text-purple-200">

                                            <span className='flex items-center gap-2'>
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
                            <p className="text-xs text-purple-300/70 mb-6">
                                {iniciando
                                    ? 'Aguardando os primeiros resultados...'
                                    : 'Inicie a detecção para visualizar os sons.'}
                            </p>
                        )}

                        {/* Tratamento de erros */}

                        {monitoramento.erro && (
                            <p
                                role="alert"
                                className="text-xs text-rose-400 mb-3"
                            >
                                {monitoramento.erro}
                            </p>
                        )}

                        {/* Controle real do monitoramento */}

                        <button
                            onClick={alternarMonitoramento}
                            className={`w-full py-3.5 rounded-xl font-bold text-xs text-white transition-all cursor-pointer shadow-lg ${
                                isDetecting
                                    ? 'bg-[#dc2626] hover:bg-red-500 shadow-red-600/20'
                                    : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30'
                            }`}
                        >
                            {isDetecting
                                ? 'Parar detecção'
                                : 'Iniciar detecção'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}