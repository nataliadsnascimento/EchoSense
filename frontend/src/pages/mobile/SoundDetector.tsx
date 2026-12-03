import type { MonitoramentoAudio } from '../../hooks/useMonitoramentoAudio.js';
import { traduzirSom, getIconeSom } from '../../services/sons';
import { ChevronLeft, Bell, Home, Clock, Search, User } from 'lucide-react';

interface DetectarSonsProps {
    onBack?: () => void;
    onNavigate?: (tab: string) => void;
    monitoramento: MonitoramentoAudio;
    pronto: boolean;
}

export const SoundDetector = ({ onBack, onNavigate, monitoramento, pronto }: DetectarSonsProps) => {
    const detectedSounds = monitoramento.resultados.map(item => ({
        id: item.indice,
        title: traduzirSom(item.classe),
        confidence: Math.round(item.pontuacao * 100),
        time: '',
        icon: getIconeSom(item.classe),
        isAlarm: false
    }));
    return (
        <div className="onboarding-screen" style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingBottom: 0 }}>
            <div
                style={{
                    height: 28,
                    backgroundColor: 'var(--purple)',
                    margin: '0 -22px 12px',
                    width: 'calc(100% + 44px)',
                    flexShrink: 0
                }}
            />

            <div className="onboarding-header" style={{ marginBottom: 16, marginTop: 4, alignItems: 'center', display: 'flex' }}>
                <button
                    className="icon-button"
                    style={{ width: 44, height: 44, flexShrink: 0, transform: 'translate(16px, 40px)' }}
                    onClick={onBack}
                >
                    <ChevronLeft size={26} />
                </button>
                <div style={{ textAlign: 'center', flex: 1, marginRight: 44, transform: 'translateY(48px)' }}>
                    <h1 style={{ color: 'var(--purple)', fontSize: 22, fontWeight: 700, margin: 0, lineHeight: 1.2 }}>
                        Sons detectados
                    </h1>
                    <span style={{ color: 'var(--muted)', fontSize: 13 }}>{monitoramento.ativo ? 'Em tempo real' : 'Monitoramento pausado'}</span>
                </div>
            </div>

            <div className="onboarding-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingBottom: 8, marginTop: 32 }}>
                <div
                    className="info-card"
                    style={{
                        padding: 0,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1.5px solid var(--border)',
                        borderRadius: 20,
                        boxShadow: '0 4px 14px rgba(76, 52, 138, 0.08)'
                    }}
                >
                    <button disabled={!pronto && !monitoramento.ativo} className="m-3 p-3 bg-[#5D4A88] rounded-xl text-white font-bold text-xs" onClick={() => monitoramento.ativo ? void monitoramento.parar() : monitoramento.iniciar()}>
                        {monitoramento.ativo ? 'Pausar monitoramento' : 'Iniciar monitoramento'}
                    </button>
                    {monitoramento.erro && <p role="alert" className="p-3 text-xs text-red-600">{monitoramento.erro}</p>}
                    {!detectedSounds.length && <p className="p-4 text-xs text-gray-500">Nenhum som identificado no momento.</p>}
                    {detectedSounds.map((item, index) => (
                        <div
                            key={item.id}
                            className="event-card"
                            style={{
                                borderRadius: 0,
                                border: 'none',
                                borderBottom: index < detectedSounds.length - 1 ? '1px solid var(--border)' : 'none',
                                padding: '14px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 14
                            }}
                        >
                            <div
                                className="event-icon"
                                style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: item.isAlarm ? '#fde8e8' : '#f0ebfb',
                                    color: item.isAlarm ? '#d9534f' : 'var(--purple)',
                                    padding: 0
                                }}
                            >
                                {item.icon}
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <strong style={{ fontSize: 15, color: 'var(--text)' }}>{item.title}</strong>
                                <small style={{ color: 'var(--muted)', fontSize: 12 }}>Confiança: {item.confidence}%</small>
                            </div>

                            <span style={{
                                fontSize: 12,
                                color: 'var(--muted)',
                                whiteSpace: 'nowrap',
                                alignSelf: 'center',
                                marginLeft: 'auto'
                            }}>
                                {item.time}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <nav style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
                height: 76,
                borderTop: '1px solid var(--border)',
                margin: '8px -22px 0px',
                background: 'white',
                paddingTop: 8,
                paddingBottom: 16
            }}>
                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, width: '100%' }} onClick={() => onNavigate?.('inicio')}>
                    <Home size={22} style={{ color: 'var(--muted)' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>Início</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, width: '100%' }} onClick={() => onNavigate?.('historico')}>
                    <Clock size={22} style={{ color: 'var(--muted)' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>Histórico</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, width: '100%' }}>
                    <div style={{ background: '#eee8fc', borderRadius: 16, padding: '4px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Search size={20} style={{ color: 'var(--purple)' }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--purple)' }}>Detectar</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, width: '100%' }} onClick={() => onNavigate?.('alertas')}>
                    <Bell size={22} style={{ color: 'var(--muted)' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>Alertas</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 0, width: '100%' }} onClick={() => onNavigate?.('perfil')}>
                    <User size={22} style={{ color: 'var(--muted)' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>Perfil</span>
                </button>
            </nav>
        </div>
    );
};
