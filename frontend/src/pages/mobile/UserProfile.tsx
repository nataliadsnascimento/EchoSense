import React, { useEffect, useState } from 'react';
import {
    User,
    Lock,
    Cpu,
    Sliders,
    ChevronRight,
    Home,
    Clock,
    Search,
    Bell,
    X
} from 'lucide-react';

interface UserProfileProps {
    onNavigate?: (tab: string) => void;
    onLogout?: () => void;
    userName?: string;
    userEmail?: string;
    onOpenSettings?: () => void;
    onOpenLogoutModal?: () => void;
    onOpenChangePassword?: () => void;
}

interface PreferenciasMobile {
    alertaTelaCheia: boolean;
    altoContraste: boolean;
}

const STORAGE_PREFERENCIAS_KEY = '@echosense:preferencias_usuario';

function lerPreferenciasIniciais(): PreferenciasMobile {
    try {
        const salvo = localStorage.getItem(STORAGE_PREFERENCIAS_KEY);
        if (salvo) {
            const parsed = JSON.parse(salvo) as Partial<PreferenciasMobile>;
            return {
                alertaTelaCheia: parsed.alertaTelaCheia ?? true,
                altoContraste: parsed.altoContraste ?? false
            };
        }
    } catch {
    }

    return {
        alertaTelaCheia: true,
        altoContraste: false
    };
}

export const UserProfile: React.FC<UserProfileProps> = ({
                                                            onNavigate,
                                                            userName,
                                                            userEmail,
                                                            onOpenSettings,
                                                            onOpenLogoutModal,
                                                            onOpenChangePassword
                                                        }) => {
    const [preferencias, setPreferencias] = useState<PreferenciasMobile>(
        () => lerPreferenciasIniciais()
    );
    const [preferenciasAberta, setPreferenciasAberta] = useState(false);
    const [mensagemSalvo, setMensagemSalvo] = useState<string | null>(null);

    useEffect(() => {
        try {
            document.documentElement.classList.toggle(
                'alto-contraste',
                Boolean(preferencias.altoContraste)
            );
            localStorage.setItem(STORAGE_PREFERENCIAS_KEY, JSON.stringify(preferencias));
        } catch {
        }
    }, [preferencias]);

    function handleAlternarAltoContraste(checked: boolean) {
        setPreferencias((prev) => ({
            ...prev,
            altoContraste: checked
        }));
        setMensagemSalvo('Preferência de contraste atualizada.');
    }

    function handleAlternarAlertaTelaCheia(checked: boolean) {
        setPreferencias((prev) => ({
            ...prev,
            alertaTelaCheia: checked
        }));
        setMensagemSalvo('Preferência de alerta atualizada.');
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F8F7FA', paddingBottom: 0, position: 'relative' }}>
            {/* Faixa Roxa Superior */}
            <div
                style={{
                    height: 24,
                    backgroundColor: 'var(--purple, #5c3c92)',
                    margin: '0 -22px 12px',
                    width: 'calc(100% + 44px)',
                    flexShrink: 0
                }}
            />

            {/* Header com Título */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, padding: '0 4px', position: 'relative' }}>
                <h1 style={{ color: 'var(--purple, #5c3c92)', fontSize: 18, fontWeight: 700, margin: 0, textAlign: 'center' }}>
                    Meu perfil
                </h1>
            </div>

            {/* Conteúdo com Rolagem */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto', padding: '0 4px 16px' }}>

                {/* Card de Identificação Dinâmica do Usuário */}
                <div style={{ background: 'white', borderRadius: 20, border: '1px solid #EFEAF8', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 12px rgba(92, 60, 146, 0.04)' }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', border: '1px solid #EFEAF8', background: '#F8F7FA', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10, color: 'var(--purple, #5c3c92)' }}>
                        <User size={32} />
                    </div>
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1A102F', margin: '0 0 2px' }}>{userName}</h2>
                    <span style={{ fontSize: 12, color: '#7E7694' }}>{userEmail}</span>
                </div>

                {/* Lista de Opções de Menu */}
                <div style={{ background: 'white', borderRadius: 20, border: '1px solid #EFEAF8', overflow: 'hidden', boxShadow: '0 2px 8px rgba(92, 60, 146, 0.04)' }}>

                    <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F0ECF8', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: '#EDE8F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple, #5c3c92)' }}>
                                <User size={16} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#2D2342' }}>Editar perfil</span>
                        </div>
                        <ChevronRight size={18} style={{ color: '#7E7694' }} />
                    </div>

                    <div
                        onClick={onOpenChangePassword}
                        style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F0ECF8', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: '#EDE8F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple, #5c3c92)' }}>
                                <Lock size={16} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#2D2342' }}>Alterar senha</span>
                        </div>
                        <ChevronRight size={18} style={{ color: '#7E7694' }} />
                    </div>

                    <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F0ECF8', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: '#EDE8F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple, #5c3c92)' }}>
                                <Cpu size={16} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#2D2342' }}>Dispositivos</span>
                        </div>
                        <ChevronRight size={18} style={{ color: '#7E7694' }} />
                    </div>

                    {/* Preferências com contraste e alertas */}
                    <div
                        onClick={() => {
                            setMensagemSalvo(null);
                            setPreferenciasAberta(true);
                        }}
                        style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: '#EDE8F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple, #5c3c92)' }}>
                                <Sliders size={16} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: 13, fontWeight: 600, color: '#2D2342' }}>Preferências</span>
                                <span style={{ fontSize: 11, color: '#7E7694' }}>
                                    {preferencias.altoContraste ? 'Alto contraste ativado' : 'Contraste padrão'}
                                </span>
                            </div>
                        </div>
                        <ChevronRight size={18} style={{ color: '#7E7694' }} />
                    </div>

                </div>

                {/* Botão Sair da Conta */}
                <button
                    onClick={onOpenLogoutModal}
                    style={{
                        background: 'white',
                        border: '1px solid #FEE2E2',
                        borderRadius: 16,
                        padding: '12px',
                        color: '#EF4444',
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: 'pointer',
                        textAlign: 'center',
                        boxShadow: '0 2px 8px rgba(239, 68, 68, 0.04)'
                    }}
                >
                    Sair da conta
                </button>

            </div>

            {/* Modal de Preferências */}
            {preferenciasAberta && (
                <div
                    onClick={() => setPreferenciasAberta(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 10, 26, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 16,
                        zIndex: 50
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: 360,
                            background: 'white',
                            borderRadius: 20,
                            padding: 20,
                            boxShadow: '0 16px 40px rgba(0,0,0,0.2)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#2D2342' }}>
                                Preferências
                            </h2>
                            <button
                                type="button"
                                aria-label="Fechar preferências"
                                onClick={() => setPreferenciasAberta(false)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7E7694', padding: 4 }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <label style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 12,
                                padding: 12,
                                borderRadius: 14,
                                border: '1px solid #EFEAF8',
                                background: '#FAF9FC',
                                cursor: 'pointer'
                            }}>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#2D2342' }}>
                                        Alto contraste
                                    </div>
                                    <div style={{ fontSize: 11, color: '#7E7694' }}>
                                        Aumenta o contraste visual na interface
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={preferencias.altoContraste}
                                    onChange={(e) => handleAlternarAltoContraste(e.target.checked)}
                                    style={{ width: 18, height: 18, accentColor: '#5c3c92', cursor: 'pointer' }}
                                />
                            </label>

                            <label style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 12,
                                padding: 12,
                                borderRadius: 14,
                                border: '1px solid #EFEAF8',
                                background: '#FAF9FC',
                                cursor: 'pointer'
                            }}>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#2D2342' }}>
                                        Alerta visual em tela cheia
                                    </div>
                                    <div style={{ fontSize: 11, color: '#7E7694' }}>
                                        Destaque visual ao detectar sons
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={preferencias.alertaTelaCheia}
                                    onChange={(e) => handleAlternarAlertaTelaCheia(e.target.checked)}
                                    style={{ width: 18, height: 18, accentColor: '#5c3c92', cursor: 'pointer' }}
                                />
                            </label>
                        </div>

                        {mensagemSalvo && (
                            <p role="status" style={{ margin: '12px 0 0', fontSize: 12, color: '#15803D', fontWeight: 600 }}>
                                {mensagemSalvo}
                            </p>
                        )}

                        {onOpenSettings && (
                            <button
                                type="button"
                                onClick={() => {
                                    setPreferenciasAberta(false);
                                    onOpenSettings();
                                }}
                                style={{
                                    width: '100%',
                                    marginTop: 14,
                                    padding: '10px 12px',
                                    borderRadius: 12,
                                    border: '1px solid #DDD4F3',
                                    background: '#F5F1FC',
                                    color: '#5c3c92',
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                Abrir configurações completas
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setPreferenciasAberta(false)}
                            style={{
                                width: '100%',
                                marginTop: 10,
                                padding: '11px 12px',
                                borderRadius: 12,
                                border: 'none',
                                background: '#5c3c92',
                                color: 'white',
                                fontSize: 13,
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            Concluir
                        </button>
                    </div>
                </div>
            )}

            {/* Barra de Navegação Inferior */}
            <nav style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
                height: 72,
                borderTop: '1px solid #EFEAF8',
                background: 'white',
                paddingTop: 8,
                paddingBottom: 12
            }}>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('inicio')}>
                    <Home size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Início</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('historico')}>
                    <Clock size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Histórico</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('detectar')}>
                    <Search size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Detectar</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('alertas')}>
                    <Bell size={20} style={{ color: '#948EA5' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#948EA5' }}>Alertas</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => onNavigate?.('perfil')}>
                    <div style={{ background: '#eee8fc', borderRadius: 14, padding: '3px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={18} style={{ color: 'var(--purple, #5c3c92)' }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple, #5c3c92)' }}>Perfil</span>
                </button>
            </nav>
        </div>
    );
};