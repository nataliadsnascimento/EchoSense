import { useState, useEffect } from 'react';
import { useMonitoramentoAudio } from './hooks/useMonitoramentoAudio.js';

import {
    encerrarSessao,
    obterUsuario,
    obterNomeCompleto
} from './services/autenticacao';

// === Importações do Desktop ===

import { SettingsDesktop } from './pages/desktop/SettingsDesktop';
import { UserProfileDesktop } from './pages/desktop/UserProfileDesktop';
import { OfflineSyncDesktop } from './pages/desktop/OfflineSyncDesktop';
import { SplashScreenDesktop } from './pages/desktop/SplashScreenDesktop';
import { OnboardingDesktop } from './pages/desktop/OnboardingDesktop';
import { LoginDesktop } from './pages/desktop/LoginDesktop';
import { SignupDesktop } from './pages/desktop/SignupDesktop';
import { SelectEnvironmentDesktop } from './pages/desktop/SelectEnvironmentDesktop';
import { CustomizeEnvironmentDesktop } from './pages/desktop/CustomizeEnvironmentDesktop';
import { HomeDesktop } from './pages/desktop/HomeDesktop';
import { AdvancedAnalysisDesktop } from './pages/desktop/AdvancedAnalysisDesktop';
import { SoundDetectorDesktop } from './pages/desktop/SoundDetectorDesktop';
import { AlertScreenDesktop } from './pages/desktop/AlertScreenDesktop';
import { AlertHistoryDesktop } from './pages/desktop/AlertHistoryDesktop';
import { AlertDetectedDesktop } from './pages/desktop/AlertDetectedDesktop';
import { AlertDetailsDesktop } from './pages/desktop/AlertDetailsDesktop';
import { AboutDesktop } from './pages/desktop/AboutDesktop';
import { HelpSupportDesktop } from './pages/desktop/HelpSupportDesktop';

// === Importações do Mobile ===

import { SplashScreen } from './pages/mobile/SplashScreen';
import { Onboarding1 } from './pages/mobile/Onboarding1';
import { Onboarding2 } from './pages/mobile/Onboarding2';
import { Onboarding3 } from './pages/mobile/Onboarding3';
import { Onboarding4 } from './pages/mobile/Onboarding4';
import { Login } from './pages/mobile/Login';
import { Signup } from './pages/mobile/Signup';
import { SelectEnvironment } from './pages/mobile/SelectEnvironment';
import { CustomizeEnvironment } from './pages/mobile/CustomizeEnvironment';
import { Home } from './pages/mobile/Home';
import { DetectedSounds } from './pages/mobile/DetectedSounds';
import { AlertScreen } from './pages/mobile/AlertScreen';
import { SoundDetector } from './pages/mobile/SoundDetector';
import { AlertHistory } from './pages/mobile/AlertHistory';
import { HistoryFilter } from './pages/mobile/HistoryFilter';
import { AlertDetails } from './components/AlertDetails';

// === Componentes globais ===

import { Sidebar } from './components/Sidebar';
import { ConfirmModal } from './components/ConfirmModal';

// === Ícones dos sons ===

function getSoundIcon(soundName: string) {

    const name = soundName.toLowerCase();

    if (
        name.includes('campainha') ||
        name.includes('doorbell')
    ) return '🔔';

    if (
        name.includes('bebê') ||
        name.includes('choro') ||
        name.includes('baby') ||
        name.includes('crying')
    ) return '👶';

    if (
        name.includes('incêndio') ||
        name.includes('fogo') ||
        name.includes('alarme') ||
        name.includes('alarm') ||
        name.includes('siren')
    ) return '🚨';

    if (
        name.includes('cão') ||
        name.includes('cachorro') ||
        name.includes('latido') ||
        name.includes('dog') ||
        name.includes('bark')
    ) return '🐕';

    if (
        name.includes('porta') ||
        name.includes('batida') ||
        name.includes('door') ||
        name.includes('knock')
    ) return '🚪';

    if (
        name.includes('speech') ||
        name.includes('fala')
    ) return '🗣️';

    if (
        name.includes('music') ||
        name.includes('música')
    ) return '🎵';

    return '🔊';
}

export function App() {

    // === Responsividade ===

    const [isMobile, setIsMobile] =
        useState(window.innerWidth < 768);

    useEffect(() => {

        const handleResize = () =>
            setIsMobile(window.innerWidth < 768);

        window.addEventListener('resize', handleResize);

        return () =>
            window.removeEventListener('resize', handleResize);

    }, []);

    // === Controle das telas ===

    const [telaAtual, setTelaAtual] =
        useState('splash');

    // === Monitoramento centralizado ===

    const monitoramento = useMonitoramentoAudio();

    const { parar } = monitoramento;

    useEffect(() => {

        if (telaAtual === 'login') {
            void parar();
        }

    }, [telaAtual, parar]);

    // === Dados do usuário ===

    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');

    // === Alertas ===

    const [alertaAtivo, setAlertaAtivo] = useState<{
        soundName: string;
        confidence: string;
        time: string;
        icon?: string;
    } | null>(null);

    // === Menu e modal ===

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    // === Ambientes ===

    const [ambienteEscolhido, setAmbienteEscolhido] =
        useState('Casa');

    const [nomeOutro, setNomeOutro] =
        useState('');

    const ambienteAtual =
        nomeOutro || ambienteEscolhido;

    // === Detalhes dos alertas mobile ===

    const [
        detalhesAlertaSelecionado,
        setDetalhesAlertaSelecionado
    ] = useState<{
        title: string;
        confidence: string;
        dateOrTime: string;
        environment?: string;
    } | null>(null);

    // === Detalhes dos alertas desktop ===

    const [
        detalhesAlertaDesktop,
        setDetalhesAlertaDesktop
    ] = useState<{
        title: string;
        confidence: number | string;
        dateOrTime: string;
        environment?: string;
    } | null>(null);

    // === Splash ===

    useEffect(() => {

        if (telaAtual === 'splash') {

            const timer = setTimeout(() => {

                setTelaAtual(
                    isMobile
                        ? 'onboarding1'
                        : 'onboarding'
                );

            }, 5000);

            return () => clearTimeout(timer);
        }

    }, [telaAtual, isMobile]);

    // === Autenticação desktop ===

    const finalizarAutenticacao = () => {

        const usuario = obterUsuario();

        if (!usuario) {
            return;
        }

        setUserName(obterNomeCompleto());

        setUserEmail(usuario.email);

        setTelaAtual('select-env');
    };

    // === Encerrar sessão ===

    const realizarLogout = () => {

        encerrarSessao();

        void monitoramento.parar();

        setAlertaAtivo(null);
        setDetalhesAlertaSelecionado(null);
        setDetalhesAlertaDesktop(null);

        setUserName('');
        setUserEmail('');

        setAmbienteEscolhido('Casa');
        setNomeOutro('');

        setIsSidebarOpen(false);
        setIsModalOpen(false);

        setTelaAtual('login');
    };

    const irParaLogin = () =>
        setTelaAtual('login');

    // === Troca de ambiente ===

    const alterarAmbiente = (novoAmbiente: string) => {

        setAmbienteEscolhido(novoAmbiente);
        setNomeOutro('');
    };

    // === Navegação mobile ===

    const handleNavigation = (tab: string) => {

        setAlertaAtivo(null);

        if (tab === 'inicio' || tab === 'home') {

            setTelaAtual('home');

        } else if (
            tab === 'detectar' ||
            tab === 'detectar-sons'
        ) {

            setTelaAtual('detectar-sons');

        } else if (
            tab === 'historico' ||
            tab === 'historico-alertas'
        ) {

            setTelaAtual('historico-alertas');

        } else if (
            tab === 'alertas' ||
            tab === 'detected-sounds'
        ) {

            setTelaAtual('detected-sounds');
        }
    };

    // === Navegação desktop ===

    const navegarDesktop = (pagina: string) => {

        setAlertaAtivo(null);

        if (
            pagina === 'inicio' ||
            pagina === 'home'
        ) {

            setTelaAtual('home');

        } else if (pagina === 'configuracoes') {

            setTelaAtual('configuracoes');

        } else if (pagina === 'perfil') {

            setTelaAtual('perfil');

        } else if (pagina === 'sincronizacao-offline') {

            setTelaAtual('sincronizacao-offline');

        } else if (
            pagina === 'historico' ||
            pagina === 'historico-alertas'
        ) {

            setTelaAtual('historico-alertas');

        } else if (pagina === 'alertas') {

            setTelaAtual('alertas');

        } else if (pagina === 'detalhes-alerta') {

            setTelaAtual('detalhes-alerta');

        } else if (
            pagina === 'detectar' ||
            pagina === 'detectar-sons' ||
            pagina === 'detected-sounds'
        ) {

            setTelaAtual('detected-sounds');

        } else if (pagina === 'analise-avancada') {

            setTelaAtual('analise-avancada');

        } else if (pagina === 'sobre') {

            setTelaAtual('sobre');

        } else if (pagina === 'ajuda') {

            setTelaAtual('ajuda');
        }
    };

    // =========================================
    // RENDERIZAÇÃO DESKTOP
    // =========================================

    const renderDesktop = () => {

        // === Alerta ativo ===

        if (alertaAtivo) {

            return (
                <AlertScreenDesktop
                    userName={userName}
                    userEmail={userEmail}
                    soundName={alertaAtivo.soundName}
                    confidence={alertaAtivo.confidence}
                    time={alertaAtivo.time}
                    icon={alertaAtivo.icon}

                    onDismiss={() => {
                        setAlertaAtivo(null);
                        setTelaAtual('home');
                    }}

                    onViewDetails={() => {

                        setDetalhesAlertaDesktop({
                            title: alertaAtivo.soundName,
                            confidence: alertaAtivo.confidence,
                            dateOrTime: alertaAtivo.time,
                            environment: ambienteAtual
                        });

                        setAlertaAtivo(null);
                        setTelaAtual('detalhes-alerta');
                    }}

                    onNavigateToHome={() => {
                        setAlertaAtivo(null);
                        setTelaAtual('home');
                    }}

                    onNavigateToHistory={() => {
                        setAlertaAtivo(null);
                        setTelaAtual('historico-alertas');
                    }}

                    onNavigateToDetect={() => {
                        setAlertaAtivo(null);
                        setTelaAtual('detected-sounds');
                    }}

                    onNavigateToAlerts={() => {
                        setAlertaAtivo(null);
                        setTelaAtual('alertas');
                    }}

                    onLogout={realizarLogout}
                />
            );
        }

        // === Splash ===

        if (telaAtual === 'splash') {

            return (
                <SplashScreenDesktop
                    onNext={() => setTelaAtual('onboarding')}
                />
            );
        }

        // === Onboarding ===

        if (telaAtual === 'onboarding') {

            return (
                <OnboardingDesktop
                    onFinish={irParaLogin}
                />
            );
        }

        // === Login desktop ===

        if (telaAtual === 'login') {

            return (
                <LoginDesktop
                    onLoginSuccess={finalizarAutenticacao}

                    onGoToSignup={() =>
                        setTelaAtual('cadastro')
                    }
                />
            );
        }

        // === Cadastro desktop ===

        if (telaAtual === 'cadastro') {

            return (
                <SignupDesktop
                    onSignupSuccess={finalizarAutenticacao}
                    onGoToLogin={irParaLogin}
                />
            );
        }

        // === Seleção de ambiente ===

        if (telaAtual === 'select-env') {

            return (
                <SelectEnvironmentDesktop
                    onNext={(
                        ambiente: string,
                        outroTexto?: string
                    ) => {

                        setAmbienteEscolhido(ambiente);

                        setNomeOutro(
                            ambiente === 'outro'
                                ? outroTexto?.trim() || ''
                                : ''
                        );

                        setTelaAtual('customize-env');
                    }}
                />
            );
        }

        // === Personalização do ambiente ===

        if (telaAtual === 'customize-env') {

            return (
                <CustomizeEnvironmentDesktop
                    ambienteEscolhido={ambienteEscolhido}
                    nomePersonalizado={nomeOutro}

                    onFinish={() =>
                        setTelaAtual('home')
                    }
                />
            );
        }

        // === Home desktop integrada à YAMNet ===

        if (telaAtual === 'home') {

            return (
                <HomeDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    monitoramento={monitoramento}

                    onChangeEnvironment={alterarAmbiente}

                    onNavigate={navegarDesktop}

                    onNavigateToHistory={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onNavigateToDetect={() =>
                        setTelaAtual('detected-sounds')
                    }

                    onNavigateToAdvancedAnalysis={() =>
                        setTelaAtual('analise-avancada')
                    }

                    onLogout={realizarLogout}
                />
            );
        }

        // === Análise avançada ===

        if (telaAtual === 'analise-avancada') {

            return (
                <AdvancedAnalysisDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    onNavigateToHome={() =>
                        setTelaAtual('home')
                    }

                    onNavigateToHistory={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onNavigateToDetect={() =>
                        setTelaAtual('detected-sounds')
                    }

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Histórico desktop ===

        if (telaAtual === 'historico-alertas') {

            return (
                <AlertHistoryDesktop
                    userName={userName}
                    userEmail={userEmail}
                    environmentName={ambienteAtual}

                    detections={[]}

                    onChangeEnvironment={alterarAmbiente}

                    onBack={() =>
                        setTelaAtual('home')
                    }

                    onSelectAlert={(alerta) => {

                        setDetalhesAlertaDesktop({
                            title: alerta.name,
                            confidence: alerta.confidence,
                            dateOrTime: alerta.timestamp,
                            environment:
                                alerta.environment ||
                                ambienteAtual
                        });

                        setTelaAtual('detalhes-alerta');
                    }}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Detector desktop integrado à YAMNet ===

        if (
            telaAtual === 'detected-sounds' ||
            telaAtual === 'detectar-sons'
        ) {

            return (
                <SoundDetectorDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    monitoramento={monitoramento}

                    onNavigateToHome={() =>
                        setTelaAtual('home')
                    }

                    onNavigateToHistory={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onNavigateToDetect={() =>
                        setTelaAtual('detected-sounds')
                    }

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Configurações ===

        if (telaAtual === 'configuracoes') {

            return (
                <SettingsDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Alertas detectados ===

        if (telaAtual === 'alertas') {

            return (
                <AlertDetectedDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    alert={null}
                    pendingAlerts={[]}

                    onViewDetails={(alertaAtual) => {

                        setDetalhesAlertaDesktop({
                            title: alertaAtual.sound,
                            confidence: alertaAtual.confidence,
                            dateOrTime: alertaAtual.time,
                            environment:
                                alertaAtual.environment ||
                                ambienteAtual
                        });

                        setTelaAtual('detalhes-alerta');
                    }}

                    onNavigate={navegarDesktop}

                    onNavigateToHistory={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onLogout={realizarLogout}
                />
            );
        }

        // === Detalhes dos alertas ===

        if (telaAtual === 'detalhes-alerta') {

            return (
                <AlertDetailsDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    alert={
                        detalhesAlertaDesktop ?? undefined
                    }

                    onDeleteEvent={() => {

                        setDetalhesAlertaDesktop(null);

                        setTelaAtual('historico-alertas');
                    }}

                    onBack={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Perfil ===

        if (telaAtual === 'perfil') {

            return (
                <UserProfileDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Sincronização offline ===

        if (telaAtual === 'sincronizacao-offline') {

            return (
                <OfflineSyncDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Sobre ===

        if (telaAtual === 'sobre') {

            return (
                <AboutDesktop
                    userName={userName}
                    userEmail={userEmail}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // === Ajuda e suporte ===

        if (telaAtual === 'ajuda') {

            return (
                <HelpSupportDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        return null;
    };

    // =========================================
    // RENDERIZAÇÃO MOBILE
    // =========================================

    const renderMobile = () => {

        return (
            <main className="bg-gray-950 min-h-screen w-full flex items-center justify-center p-2">

                <div className="w-full max-w-[412px] h-[780px] bg-[#F8F7FA] shadow-2xl overflow-hidden rounded-[32px] border-4 border-gray-800 flex flex-col relative">

                    {alertaAtivo ? (

                        <AlertScreen
                            soundName={alertaAtivo.soundName}
                            confidence={alertaAtivo.confidence}
                            time={alertaAtivo.time}

                            onDismiss={() =>
                                setAlertaAtivo(null)
                            }

                            onViewDetails={() => {

                                setDetalhesAlertaSelecionado({
                                    title: alertaAtivo.soundName,
                                    confidence: alertaAtivo.confidence,
                                    dateOrTime: alertaAtivo.time,
                                    environment: ambienteAtual
                                });

                                setAlertaAtivo(null);
                                setTelaAtual('detalhes-alerta');
                            }}
                        />

                    ) : (

                        <>

                            {/* Splash */}

                            {telaAtual === 'splash' && (
                                <SplashScreen
                                    onNext={() =>
                                        setTelaAtual('onboarding1')
                                    }
                                />
                            )}

                            {/* Onboarding */}

                            {telaAtual === 'onboarding1' && (
                                <Onboarding1
                                    onNext={() =>
                                        setTelaAtual('onboarding2')
                                    }

                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding2' && (
                                <Onboarding2
                                    onNext={() =>
                                        setTelaAtual('onboarding3')
                                    }

                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding3' && (
                                <Onboarding3
                                    onNext={() =>
                                        setTelaAtual('onboarding4')
                                    }

                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding4' && (
                                <Onboarding4
                                    onFinish={irParaLogin}
                                />
                            )}

                            {/* Login mobile */}

                            {telaAtual === 'login' && (
                                <Login
                                    onLoginSuccess={() =>
                                        setTelaAtual('select-env')
                                    }

                                    onGoToSignup={() =>
                                        setTelaAtual('cadastro')
                                    }
                                />
                            )}

                            {/* Cadastro mobile */}

                            {telaAtual === 'cadastro' && (
                                <Signup
                                    onSignupSuccess={() =>
                                        setTelaAtual('select-env')
                                    }

                                    onGoToLogin={irParaLogin}
                                />
                            )}

                            {/* Seleção de ambiente */}

                            {telaAtual === 'select-env' && (
                                <SelectEnvironment
                                    onNext={() =>
                                        setTelaAtual('customize-env')
                                    }
                                />
                            )}

                            {/* Personalização de ambiente */}

                            {telaAtual === 'customize-env' && (
                                <CustomizeEnvironment
                                    onFinish={() =>
                                        setTelaAtual('home')
                                    }
                                />
                            )}

                            {/* Detalhes de alerta */}

                            {telaAtual === 'detalhes-alerta' &&
                                detalhesAlertaSelecionado && (

                                <AlertDetails
                                    onBack={() =>
                                        setTelaAtual('historico-alertas')
                                    }

                                    onNavigate={handleNavigation}

                                    onDeleteEvent={() => {

                                        setDetalhesAlertaSelecionado(null);

                                        setTelaAtual('historico-alertas');
                                    }}

                                    mainAlert={
                                        detalhesAlertaSelecionado
                                    }
                                />
                            )}

                            {/* Detector mobile */}

                            {telaAtual === 'detectar-sons' && (
                                <SoundDetector
                                    onBack={() =>
                                        setTelaAtual('home')
                                    }

                                    onNavigate={handleNavigation}
                                />
                            )}

                            {/* Histórico mobile */}

                            {telaAtual === 'historico-alertas' && (
                                <AlertHistory
                                    onBack={() =>
                                        setTelaAtual('home')
                                    }

                                    onOpenFilter={() =>
                                        setTelaAtual('filtros-historico')
                                    }

                                    onNavigate={handleNavigation}

                                    onSelectAlert={(alerta?: any) => {

                                        if (!alerta) return;

                                        const nomeSom =
                                            alerta.name ||
                                            alerta.title ||
                                            'Som não identificado';

                                        const conf =
                                            alerta.confidence ||
                                            'Não informada';

                                        const hora =
                                            alerta.time ||
                                            alerta.dateOrTime ||
                                            'Não informada';

                                        setDetalhesAlertaSelecionado({
                                            title: nomeSom,
                                            confidence: conf,
                                            dateOrTime: hora,
                                            environment: ambienteAtual
                                        });

                                        setTelaAtual('detalhes-alerta');
                                    }}
                                />
                            )}

                            {/* Filtros do histórico */}

                            {telaAtual === 'filtros-historico' && (
                                <HistoryFilter
                                    onBack={() =>
                                        setTelaAtual('historico-alertas')
                                    }
                                />
                            )}

                            {/* Home mobile */}

                            {telaAtual === 'home' && (
                                <Home
                                    userName={userName}

                                    onOpenSidebar={() =>
                                        setIsSidebarOpen(true)
                                    }

                                    onNavigateToDetect={() =>
                                        setTelaAtual('detected-sounds')
                                    }

                                    onNavigateToHistory={() =>
                                        setTelaAtual('historico-alertas')
                                    }
                                />
                            )}

                            {/* Sons detectados mobile */}

                            {telaAtual === 'detected-sounds' && (
                                <DetectedSounds
                                    onBack={() =>
                                        setTelaAtual('home')
                                    }

                                    onSelectAlert={(alerta?: any) => {

                                        if (!alerta) return;

                                        const nomeSom =
                                            alerta.name ||
                                            'Som não identificado';

                                        setAlertaAtivo({
                                            soundName: nomeSom,

                                            confidence:
                                                alerta.confidence ||
                                                'Não informada',

                                            time:
                                                alerta.time ||
                                                'Não informada',

                                            icon:
                                                getSoundIcon(nomeSom)
                                        });
                                    }}
                                />
                            )}

                            {/* Menu lateral mobile */}

                            <Sidebar
                                isOpen={isSidebarOpen}

                                onClose={() =>
                                    setIsSidebarOpen(false)
                                }

                                onNavigate={handleNavigation}

                                onOpenLogoutModal={() => {

                                    setIsSidebarOpen(false);
                                    setIsModalOpen(true);
                                }}

                                userName={userName}
                            />

                            {/* Confirmação de saída */}

                            <ConfirmModal
                                isOpen={isModalOpen}

                                title="Tem certeza que deseja sair?"

                                confirmLabel="Sair"

                                onConfirm={realizarLogout}

                                onCancel={() =>
                                    setIsModalOpen(false)
                                }
                            />
                        </>
                    )}
                </div>
            </main>
        );
    };

    return isMobile
        ? renderMobile()
        : renderDesktop();
}

export default App;