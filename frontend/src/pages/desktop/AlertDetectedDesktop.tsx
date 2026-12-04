import { useEffect, useMemo, useState } from 'react';
import {
    Bell,
    Clock,
    MapPin,
    ShieldAlert,
    Volume2,
    X,
    ArrowUpRight,
    CheckCircle2
} from 'lucide-react';
import { SidebarDesktop } from '../../components/SidebarDesktop';

import {
    lerPreferenciasPiscarTela,
    notificarMonitorAdicional
} from '../../services/preferenciasAlerta';

export type AlertPriority = 'Crítico' | 'Alto' | 'Médio' | 'Baixo';

export interface DetectedAlertData {
    id: string;
    sound: string;
    confidence: number | string;
    time: string;
    environment?: string;
    priority?: AlertPriority;
    device?: string;
    description?: string;
}

interface AlertDetectedDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    /** Alerta prioritário vindo da IA / detecção em tempo real */
    alert?: DetectedAlertData | null;
    /** Fila de alertas pendentes vinda da IA / estado global */
    pendingAlerts?: DetectedAlertData[];
    /** Chamado quando o usuário confirma ("Entendi") um alerta */
    onAcknowledge?: (alertId: string) => void;
    /** Chamado ao clicar em "Ver detalhes" para navegar para AlertDetailsDesktop */
    onViewDetails?: (alert: DetectedAlertData) => void;
    onNavigate?: (pagina: string) => void;
    onNavigateToHistory?: () => void;
    onLogout?: () => void;
}

function formatConfidenceLabel(confidence: number | string): string {
    if (typeof confidence === 'number') {
        const clamped = Math.max(0, Math.min(100, Math.round(confidence)));
        return `${clamped}%`;
    }
    const trimmed = confidence.trim();
    return trimmed.endsWith('%') ? trimmed : `${trimmed}%`;
}

function getCurrentTimeString(): string {
    return new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function buildFallbackAlerts(environmentName: string): DetectedAlertData[] {
    const now = getCurrentTimeString();
    const normalizedEnv = environmentName.toLowerCase();

    const defaultDevices =
        normalizedEnv.includes('trabalho') || normalizedEnv.includes('escritório')
            ? {
                bellDevice: 'Sensor Recepção',
                alarmDevice: 'Sensor Área Operacional',
                cryDevice: 'Sensor Sala de Apoio'
            }
            : {
                bellDevice: 'Sensor Sala de Estar',
                alarmDevice: 'Sensor Cozinha',
                cryDevice: 'Sensor Quarto 01'
            };

    return [
        {
            id: 'sim-1',
            sound: 'Campainha',
            confidence: 98,
            time: now,
            environment: environmentName,
            priority: 'Alto',
            device: defaultDevices.bellDevice,
            description: `Som de campainha detectado no ambiente ${environmentName}.`
        },
        {
            id: 'sim-2',
            sound: 'Alarme de incêndio',
            confidence: 96,
            time: now,
            environment: environmentName,
            priority: 'Crítico',
            device: defaultDevices.alarmDevice,
            description: `Sinal sonoro de alarme identificado no ambiente ${environmentName}.`
        },
        {
            id: 'sim-3',
            sound: 'Choro de bebê',
            confidence: 93,
            time: now,
            environment: environmentName,
            priority: 'Médio',
            device: defaultDevices.cryDevice,
            description: `Choro de bebê detectado no ambiente ${environmentName} (sem restrição por tipo de local).`
        }
    ];
}

export function AlertDetectedDesktop({
                                         userName,
                                         userEmail,
                                         currentEnvironment = 'Casa',
                                         alert,
                                         pendingAlerts,
                                         onAcknowledge,
                                         onViewDetails,
                                         onNavigate,
                                         onNavigateToHistory,
                                         onLogout
                                     }: AlertDetectedDesktopProps) {
    const resolvedEnvironment = currentEnvironment.trim() || 'Casa';

    const incomingQueue = useMemo<DetectedAlertData[]>(() => {
        const list: DetectedAlertData[] = [];

        if (alert) {
            list.push(alert);
        }

        if (pendingAlerts && pendingAlerts.length > 0) {
            for (const item of pendingAlerts) {
                if (!list.some((existing) => existing.id === item.id)) {
                    list.push(item);
                }
            }
        }

        if (list.length > 0) {
            return list;
        }

        if (Array.isArray(pendingAlerts) && pendingAlerts.length === 0 && !alert) {
            return [];
        }

        return buildFallbackAlerts(resolvedEnvironment);
    }, [alert, pendingAlerts, resolvedEnvironment]);

    const [queue, setQueue] = useState<DetectedAlertData[]>(incomingQueue);
    const [showDetails, setShowDetails] = useState(false);

    const [piscarAtualAtivo, setPiscarAtualAtivo] = useState<boolean>(
        () => lerPreferenciasPiscarTela().piscarTelaAtual
    );

    useEffect(() => {
        setQueue(incomingQueue);
        setShowDetails(false);
    }, [incomingQueue]);

    const activeAlert = queue[0] ?? null;

    useEffect(() => {
        const prefs = lerPreferenciasPiscarTela();
        setPiscarAtualAtivo(prefs.piscarTelaAtual);

        if (activeAlert && !activeAlert.id.startsWith('sim-') && prefs.piscarTelaAdicional) {
            notificarMonitorAdicional(
                activeAlert.sound,
                formatConfidenceLabel(activeAlert.confidence)
            );
        }
    }, [activeAlert?.id]);

    function handleAcknowledge() {
        if (!activeAlert) {
            onNavigate?.('inicio');
            return;
        }

        const acknowledgedId = activeAlert.id;
        onAcknowledge?.(acknowledgedId);

        const remaining = queue.filter((item) => item.id !== acknowledgedId);
        setShowDetails(false);
        setQueue(remaining);

        if (remaining.length === 0) {
            onNavigate?.('inicio');
        }
    }

    const activeEnvironmentName =
        activeAlert?.environment?.trim() || resolvedEnvironment;
    const activePriority = activeAlert?.priority || 'Alto';

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#060624] font-sans text-white">
            {activeAlert && piscarAtualAtivo && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-50 animate-pulse border-8 border-[#EF232C] bg-[#EF232C]/20 shadow-[inset_0_0_60px_rgba(239,35,44,0.45)]"
                />
            )}

            {/* ÁREA PRINCIPAL DO ALERTA */}
            <main className="relative flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10">
                {/* Brilho radial sutil atrás do sino */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-[460px] w-[460px] rounded-full bg-[#E11D2E]/10 blur-3xl" />
                </div>

                {activeAlert ? (
                    <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
                        {/* BADGE SUPERIOR */}
                        <span className="mb-9 inline-flex items-center justify-center rounded-full bg-[#6B1A26] px-9 py-2.5 text-base font-bold tracking-wide text-white shadow-lg shadow-black/30">
                            Alerta detectado
                        </span>

                        {/* ÍCONE DE SINO COM ANÉIS CONCÊNTRICOS */}
                        <div className="relative mb-8 flex h-56 w-56 items-center justify-center">
                            <div className="absolute inset-0 rounded-full border-[14px] border-[#3E1023] animate-pulse" />
                            <div className="absolute inset-5 rounded-full border-[10px] border-[#DF1B24]" />
                            <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#060624]">
                                <Bell
                                    size={84}
                                    className="fill-[#DF1B24] text-[#DF1B24]"
                                    strokeWidth={1.8}
                                />
                            </div>
                        </div>

                        {/* NOME DO SOM DETECTADO */}
                        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                            {activeAlert.sound}
                        </h1>

                        {/* CONFIANÇA E HORÁRIO */}
                        <div className="mt-3.5 space-y-1 text-base font-medium text-[#C5C3D6]">
                            <p>Confiança: {formatConfidenceLabel(activeAlert.confidence)}</p>
                            <p>{activeAlert.time || getCurrentTimeString()}</p>
                        </div>

                        {/* BOTÃO PRINCIPAL: ENTENDI */}
                        <button
                            type="button"
                            onClick={handleAcknowledge}
                            className="mt-8 w-full max-w-[340px] rounded-xl bg-[#DF1B24] px-6 py-4 text-base font-bold text-white shadow-lg shadow-[#DF1B24]/25 transition-all hover:bg-[#c5161e] active:scale-[0.99] cursor-pointer"
                        >
                            Entendi
                        </button>

                        {/* AÇÃO SECUNDÁRIA: VER DETALHES */}
                        <button
                            type="button"
                            onClick={() => {
                                if (onViewDetails) {
                                    onViewDetails(activeAlert);
                                } else {
                                    setShowDetails((prev) => !prev);
                                }
                            }}
                            className="mt-5 text-lg font-bold text-[#EF232C] transition-colors hover:text-[#ff4952] cursor-pointer"
                        >
                            {showDetails ? 'Ocultar detalhes' : 'Ver detalhes'}
                        </button>

                        {/* PAINEL EXPANSÍVEL (FALLBACK SE onViewDetails NÃO FOR PASSADO) */}
                        {showDetails && (
                            <div className="mt-6 w-full rounded-2xl border border-white/10 bg-[#111033]/95 p-6 text-left shadow-2xl backdrop-blur-md">
                                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                                    <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#FF5C66]">
                                        <ShieldAlert size={18} />
                                        Detalhes da ocorrência
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setShowDetails(false)}
                                        aria-label="Fechar detalhes"
                                        className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white cursor-pointer"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div className="rounded-xl bg-white/[0.04] p-4">
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-[#B4AEC9]">
                                            <MapPin size={15} className="text-purple-400" />
                                            Ambiente
                                        </span>
                                        <strong className="mt-1.5 block text-base font-semibold text-white">
                                            {activeEnvironmentName}
                                        </strong>
                                    </div>

                                    <div className="rounded-xl bg-white/[0.04] p-4">
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-[#B4AEC9]">
                                            <Clock size={15} className="text-purple-400" />
                                            Prioridade
                                        </span>
                                        <strong className="mt-1.5 block text-base font-semibold text-[#FF6B74]">
                                            {activePriority}
                                        </strong>
                                    </div>

                                    {activeAlert.device && (
                                        <div className="rounded-xl bg-white/[0.04] p-4 sm:col-span-2">
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-[#B4AEC9]">
                                                <Volume2 size={15} className="text-purple-400" />
                                                Dispositivo captador
                                            </span>
                                            <strong className="mt-1.5 block text-base font-semibold text-white">
                                                {activeAlert.device}
                                            </strong>
                                        </div>
                                    )}
                                </div>

                                {activeAlert.description && (
                                    <p className="mt-4 text-sm leading-relaxed text-[#C5C3D6]">
                                        {activeAlert.description}
                                    </p>
                                )}

                                {onNavigateToHistory && (
                                    <button
                                        type="button"
                                        onClick={onNavigateToHistory}
                                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                                    >
                                        Abrir no histórico completo
                                        <ArrowUpRight size={16} />
                                    </button>
                                )}
                            </div>
                        )}

                        {/* INDICADOR DISCRETO SE HOUVER MAIS ALERTAS NA FILA */}
                        {queue.length > 1 && (
                            <p className="mt-6 text-sm font-medium text-[#9E9AB8]">
                                + {queue.length - 1}{' '}
                                {queue.length - 1 === 1
                                    ? 'alerta pendente na fila'
                                    : 'alertas pendentes na fila'}
                            </p>
                        )}
                    </div>
                ) : (
                    /* ESTADO VAZIO CASO TODOS OS ALERTAS TENHAM SIDO CONFIRMADOS */
                    <div className="relative z-10 flex max-w-md flex-col items-center text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-white">
                            Nenhum alerta pendente
                        </h2>
                        <p className="mt-2 text-sm text-[#B4AEC9]">
                            Todos os alertas detectados já foram visualizados.
                        </p>
                        <button
                            type="button"
                            onClick={() => onNavigate?.('inicio')}
                            className="mt-6 rounded-xl bg-[#6C47FF] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#5836E0] cursor-pointer"
                        >
                            Voltar ao início
                        </button>
                    </div>
                )}
            </main>

            {/* SIDEBAR DIREITA REUTILIZADA */}
            <SidebarDesktop
                activeTab="alertas"
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onNavigateToHistory={onNavigateToHistory}
                onLogout={onLogout}
            />
        </div>
    );
}