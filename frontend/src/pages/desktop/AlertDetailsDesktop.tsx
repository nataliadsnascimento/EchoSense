import { useState } from 'react';
import {
    Bell,
    ChevronDown,
    House,
    UserRound,
    Trash2,
    Flame,
    Baby,
    Volume2,
    X,
    AlertTriangle
} from 'lucide-react';
import { SidebarDesktop } from '../../components/SidebarDesktop';

export interface AlertDetailsData {
    id?: string | number;
    title: string;
    confidence: number | string;
    dateOrTime: string;
    detectedDate?: string;
    duration?: string;
    audioLevel?: string;
    environment?: string;
    timelineNote?: string;
    /** Valores normalizados de 0 a 100 para desenhar as barras da onda */
    waveformBars?: number[];
    /** Índice da barra em destaque (ex.: pico de intensidade) */
    peakIndex?: number;
}

interface AlertDetailsDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    alert?: AlertDetailsData | null;
    onDeleteEvent?: (alert?: AlertDetailsData) => void;
    onBack?: () => void;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

const DEFAULT_WAVEFORM = [28, 52, 74, 96, 68, 84, 58, 72, 46, 64, 42, 30];

function formatConfidenceBadge(confidence: number | string): string {
    if (typeof confidence === 'number') {
        const clamped = Math.max(0, Math.min(100, Math.round(confidence)));
        return `${clamped}% de confiança`;
    }
    const trimmed = confidence.trim();
    const withPercent = trimmed.endsWith('%') ? trimmed : `${trimmed}%`;
    return withPercent.toLowerCase().includes('confiança')
        ? withPercent
        : `${withPercent} de confiança`;
}

function renderSoundIcon(soundTitle: string) {
    const normalized = soundTitle.toLowerCase();
    if (
        normalized.includes('incêndio') ||
        normalized.includes('fogo') ||
        normalized.includes('alarme')
    ) {
        return <Flame size={44} strokeWidth={1.8} />;
    }
    if (normalized.includes('bebê') || normalized.includes('choro')) {
        return <Baby size={44} strokeWidth={1.8} />;
    }
    if (normalized.includes('campainha')) {
        return <Bell size={44} strokeWidth={1.8} />;
    }
    return <Volume2 size={44} strokeWidth={1.8} />;
}

export function AlertDetailsDesktop({
                                        userName,
                                        userEmail,
                                        currentEnvironment = 'Casa',
                                        alert,
                                        onDeleteEvent,
                                        onBack,
                                        onNavigate,
                                        onLogout
                                    }: AlertDetailsDesktopProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const activeAlert: AlertDetailsData = alert ?? {
        id: 'default-1',
        title: 'Campainha',
        confidence: 98,
        dateOrTime: '27/12/2026 • 10:23:45',
        detectedDate: '27/12/2026',
        duration: '3.2 segundos',
        audioLevel: 'Alto',
        environment: currentEnvironment,
        timelineNote: 'Pico de intensidade identificado no primeiro segundo.',
        waveformBars: DEFAULT_WAVEFORM,
        peakIndex: 3
    };

    const resolvedEnvironment =
        activeAlert.environment?.trim() || currentEnvironment.trim() || 'Casa';

    const dateSubtitle =
        activeAlert.detectedDate ||
        (activeAlert.dateOrTime.includes('•')
            ? activeAlert.dateOrTime.split('•')[0].trim()
            : new Date().toLocaleDateString('pt-BR'));

    const bars =
        activeAlert.waveformBars && activeAlert.waveformBars.length > 0
            ? activeAlert.waveformBars
            : DEFAULT_WAVEFORM;

    const peakIdx =
        typeof activeAlert.peakIndex === 'number'
            ? activeAlert.peakIndex
            : bars.indexOf(Math.max(...bars));

    function handleConfirmDelete() {
        setShowDeleteModal(false);
        if (onDeleteEvent) {
            onDeleteEvent(activeAlert);
        } else {
            onBack ? onBack() : onNavigate?.('historico-alertas');
        }
    }

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">
            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
                {/* CABEÇALHO */}
                <header className="flex min-h-[94px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-5 lg:px-10">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            Detalhes do alerta
                        </h1>
                        <p className="mt-1 text-xs text-[#B4AEC9]">
                            Evento detectado em {dateSubtitle}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* AMBIENTE ATUAL */}
                        <div className="flex items-center gap-2 rounded-xl border border-[#352C57] bg-[#241E3B] px-3 py-2 text-[#C4B2FF]">
                            <House size={16} />
                            <div className="text-[10px] leading-tight">
                                <div className="text-[#B4A7DC]">
                                    Ambiente atual
                                </div>
                                <div className="font-semibold text-white">
                                    {resolvedEnvironment}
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

                        {/* ACESSO AO PERFIL */}
                        <button
                            type="button"
                            onClick={() => onNavigate?.('perfil')}
                            className="flex items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                <UserRound size={16} />
                            </span>
                            <span className="max-w-24 truncate text-xs text-[#F3F1F8]">
                                {(userName.trim() || 'Usuário').split(' ')[0]}
                            </span>
                            <ChevronDown size={13} className="text-[#B4AEC9]" />
                        </button>
                    </div>
                </header>

                {/* CONTEÚDO DA PÁGINA */}
                <main className="flex-1 p-6 lg:p-8">
                    <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* CARD ESQUERDO: RESUMO DO EVENTO + EXCLUIR EVENTO */}
                        <section className="flex flex-col justify-between rounded-2xl border border-[#25213D] bg-[#161324] p-7 lg:col-span-5">
                            <div>
                                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                    {renderSoundIcon(activeAlert.title)}
                                </div>

                                <h2 className="mt-6 text-2xl font-bold text-white">
                                    {activeAlert.title}
                                </h2>

                                <div className="mt-3">
                                    <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-400">
                                        {formatConfidenceBadge(activeAlert.confidence)}
                                    </span>
                                </div>

                                <p className="mt-3 text-sm text-[#B4AEC9]">
                                    {activeAlert.dateOrTime}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(true)}
                                className="mt-16 flex w-full items-center justify-center gap-2 rounded-xl bg-[#DF1B24] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#DF1B24]/20 transition-colors hover:bg-[#c5161e] cursor-pointer"
                            >
                                <Trash2 size={16} />
                                Excluir evento
                            </button>
                        </section>

                        {/* COLUNA DIREITA: INFORMAÇÕES + LINHA DO TEMPO */}
                        <div className="flex flex-col gap-6 lg:col-span-7">
                            {/* CARD INFORMAÇÕES */}
                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">
                                <h2 className="mb-4 text-base font-bold text-white">
                                    Informações
                                </h2>

                                <div className="divide-y divide-[#25213D] text-sm">
                                    <div className="flex items-center justify-between py-3.5">
                                        <span className="text-[#B4AEC9]">
                                            Duração do som
                                        </span>
                                        <span className="font-semibold text-white">
                                            {activeAlert.duration || '3.2 segundos'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-3.5">
                                        <span className="text-[#B4AEC9]">
                                            Nível do áudio
                                        </span>
                                        <span className="font-semibold text-white">
                                            {activeAlert.audioLevel || 'Alto'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between pt-3.5">
                                        <span className="text-[#B4AEC9]">
                                            Ambiente
                                        </span>
                                        <span className="font-semibold text-white">
                                            {resolvedEnvironment}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {/* CARD LINHA DO TEMPO DO EVENTO */}
                            <section className="flex flex-1 flex-col justify-between rounded-2xl border border-[#25213D] bg-[#161324] p-6">
                                <h2 className="mb-4 text-base font-bold text-white">
                                    Linha do tempo do evento
                                </h2>

                                <div className="flex min-h-[165px] items-center justify-center rounded-2xl border border-[#25213D] bg-[#1C1830] px-6 py-8">
                                    <div className="flex h-24 items-center justify-center gap-2.5">
                                        {bars.map((heightPercent, idx) => {
                                            const isPeak = idx === peakIdx;
                                            const safeHeight = Math.max(
                                                18,
                                                Math.min(100, heightPercent)
                                            );

                                            return (
                                                <span
                                                    key={idx}
                                                    style={{ height: `${safeHeight}%` }}
                                                    className={`w-2 rounded-full transition-all ${
                                                        isPeak
                                                            ? 'bg-[#EF232C]'
                                                            : 'bg-[#7B5CFF]'
                                                    }`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>

                                <p className="mt-4 text-xs text-[#B4AEC9]">
                                    {activeAlert.timelineNote ||
                                        'Pico de intensidade identificado no primeiro segundo.'}
                                </p>
                            </section>
                        </div>
                    </div>
                </main>
            </div>

            {/* BARRA LATERAL REUTILIZADA */}
            <SidebarDesktop
                activeTab="historico"
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />

            {/* MODAL DE CONFIRMAÇÃO PARA EXCLUIR EVENTO */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-[#25213D] bg-[#161324] p-6 shadow-2xl">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#542431] bg-[#331820] text-[#FF7A88]">
                                    <AlertTriangle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-white">
                                        Excluir evento?
                                    </h3>
                                    <p className="text-xs text-[#B4AEC9]">
                                        Essa ação removerá o registro de{' '}
                                        <strong className="text-white">
                                            {activeAlert.title}
                                        </strong>
                                        .
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                aria-label="Fechar modal"
                                className="rounded-lg p-1 text-[#B4AEC9] hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                className="rounded-xl border border-[#2C2747] bg-[#1C1830] px-4 py-2.5 text-xs font-semibold text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="rounded-xl bg-[#DF1B24] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#c5161e] cursor-pointer"
                            >
                                Excluir evento
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}