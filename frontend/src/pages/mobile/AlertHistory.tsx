import type React from 'react';
import type { EventoSonoroResponse } from '../../services/eventosSonoros';
import { getIconeSom } from '../../services/sons';
import {
    ChevronLeft,
    SlidersHorizontal,
    Bell,
    Home,
    Clock,
    Search,
    User
} from 'lucide-react';

interface HistoricoAlertasProps {
    onBack?: () => void;
    onOpenFilter?: () => void;
    onNavigate?: (tab: string) => void;
    onSelectAlert?: (alerta: EventoSonoroResponse) => void;
    eventos?: EventoSonoroResponse[];
}

export const AlertHistory: React.FC<HistoricoAlertasProps> = ({ onBack, onOpenFilter, onNavigate, onSelectAlert, eventos = [] }) => {
    const historyGroups = eventos.map(evento => ({
        id: evento.id,
        title: evento.tipoSom.nomeSom,
        detections: 1,
        time: new Date(evento.dataHora).toLocaleString('pt-BR'),
        confidence: Math.round(evento.confianca),
        icon: getIconeSom(evento.tipoSom.nomeSom),
        evento
    }));
    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F8F7FA', paddingBottom: 0 }}>
            <div
                style={{
                    height: 24,
                    backgroundColor: 'var(--purple, #5c3c92)',
                    margin: '0 -22px 8px',
                    width: 'calc(100% + 44px)',
                    flexShrink: 0
                }}
            />

            <div
                className="onboarding-header"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                    marginTop: 2
                }}
            >
                <button
                    className="icon-button"
                    style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: 'none'
                    }}
                    onClick={onBack}
                >
                    <ChevronLeft size={26} style={{ color: 'var(--purple, #5c3c92)' }} />
                </button>

                <h1 style={{ color: 'var(--purple, #5c3c92)', fontSize: 20, fontWeight: 700, margin: 0, textAlign: 'center' }}>
                    Histórico de alertas
                </h1>

                <button
                    className="icon-button"
                    style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        border: '1px solid var(--border, #E2E8F0)',
                        background: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
                    }}
                    onClick={onOpenFilter}
                >
                    <SlidersHorizontal size={18} style={{ color: 'var(--purple, #5c3c92)' }} />
                </button>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 10 }}>
                {historyGroups.length === 0 && <p className="p-4 text-center text-xs text-gray-500">Nenhum evento registrado para os filtros atuais.</p>}
                {historyGroups.map((group) => (
                    <div
                        key={group.id}
                        style={{
                            background: 'white',
                            borderRadius: 16,
                            border: '1px solid #EFEAF8',
                            overflow: 'hidden',
                            boxShadow: '0 2px 8px rgba(92, 60, 146, 0.04)'
                        }}
                    >

                        <div
                            style={{
                                background: '#EDE8F7',
                                padding: '8px 12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10
                            }}
                        >
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 10,
                                    background: '#DFD7F3',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--purple, #5c3c92)'
                                }}
                            >
                                {group.icon}
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#2D2342' }}>{group.title}</h3>
                                <span style={{ fontSize: 11, color: '#7E7694' }}>{group.detections} detecção</span>
                            </div>
                        </div>

                        <div
                            style={{
                                padding: '8px 12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderBottom: '1px solid #F0ECF8'
                            }}
                        >
                            <div>
                                <h4 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#2D2342' }}>{group.title}</h4>
                                <span style={{ fontSize: 11, color: '#7E7694' }}>Confiança: {group.confidence}%</span>
                            </div>
                            <span style={{ fontSize: 11, color: '#7E7694', fontWeight: 500 }}>{group.time}</span>
                        </div>

                        <button type="button" onClick={() => onSelectAlert?.(group.evento)} className="w-full text-left p-3 text-xs font-bold text-[#5D4A88]">
                            Ver detalhes · {group.evento.ambiente.nomeAmbiente}
                        </button>
                    </div>
                ))}
            </div>

            <nav style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
                height: 68,
                borderTop: '1px solid #EFEAF8',
                margin: '4px -22px 0px',
                background: 'white',
                paddingTop: 6,
                paddingBottom: 12
            }}>
                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('inicio')}>
                    <Home size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Início</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('historico')}>
                    <div style={{ background: '#eee8fc', borderRadius: 14, padding: '3px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Clock size={18} style={{ color: 'var(--purple, #5c3c92)' }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple, #5c3c92)' }}>Histórico</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('detectar')}>
                    <Search size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Detectar</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('alertas')}>
                    <Bell size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Alertas</span>
                </button>

                <button className="skip-button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 0, width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('perfil')}>
                    <User size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Perfil</span>
                </button>
            </nav>
        </div>
    );
};
