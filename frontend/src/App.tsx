import { useConfiguracaoDeteccao } from './hooks/useConfiguracaoDeteccao';
import { useState, useEffect, useRef } from 'react';

import { useMonitoramentoAudio } from './hooks/useMonitoramentoAudio.js';
import { usePersistenciaSons } from './hooks/usePersistenciaSons';

import {
    encerrarSessao,
    obterUsuario,
    obterNomeCompleto,
    obterToken
} from './services/autenticacao';

import { excluirEvento } from './services/eventosSonoros';

// === Desktop ===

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

// === Mobile ===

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

// === Funções auxiliares ===

function getSoundIcon(soundName: string) {

    const name = soundName.toLowerCase();

    if (name.includes('campainha') || name.includes('doorbell'))
        return '🔔';

    if (name.includes('bebê') || name.includes('choro') ||
        name.includes('baby') || name.includes('crying'))
        return '👶';

    if (name.includes('incêndio') || name.includes('fogo') ||
        name.includes('alarme') || name.includes('alarm') ||
        name.includes('siren'))
        return '🚨';

    if (name.includes('cão') || name.includes('cachorro') ||
        name.includes('latido') || name.includes('dog') ||
        name.includes('bark'))
        return '🐕';

    if (name.includes('porta') || name.includes('batida') ||
        name.includes('door') || name.includes('knock'))
        return '🚪';

    if (name.includes('speech') || name.includes('fala'))
        return '🗣️';

    if (name.includes('music') || name.includes('música'))
        return '🎵';

    return '🔊';
}

function obterTipoAmbiente(nome: string): string {

    const normalizado = nome.trim().toLowerCase();

    if (normalizado === 'casa' || normalizado === 'em casa')
        return 'casa';

    if (normalizado === 'trabalho')
        return 'trabalho';

    if (normalizado === 'rua' || normalizado === 'na rua')
        return 'rua';

    return 'outro';
}

function obterNomeAmbiente(tipo: string, personalizado: string) {

    if (personalizado.trim())
        return personalizado.trim();

    if (tipo === 'casa')
        return 'Casa';

    if (tipo === 'trabalho')
        return 'Trabalho';

    if (tipo === 'rua')
        return 'Rua';

    return tipo === 'outro'
        ? 'Ambiente personalizado'
        : tipo;
}

function formatarDataHora(dataHora: string): string {

    const data = new Date(dataHora);

    if (Number.isNaN(data.getTime())) {
        return dataHora;
    }

    return data.toLocaleString('pt-BR');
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

    // === Navegação ===

    const [telaAtual, setTelaAtual] =
        useState('splash');

    // === Monitoramento centralizado ===

    const monitoramento = useMonitoramentoAudio();

    const { parar } = monitoramento;

    useEffect(() => {

        if (telaAtual === 'login' || isMobile) {
            void parar();
        }

    }, [telaAtual, parar, isMobile]);

    // === Usuário ===

    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');

    // === Ambientes ===

    const [ambienteEscolhido, setAmbienteEscolhido] =
        useState('casa');

    const [nomeOutro, setNomeOutro] =
        useState('');

    const [ambienteConfirmado, setAmbienteConfirmado] =
        useState(false);

    const ambienteAtual = obterNomeAmbiente(
        ambienteEscolhido,
        nomeOutro
    );

    const tipoAmbiente = obterTipoAmbiente(
        ambienteEscolhido
    );

    const [sonsSelecionados, setSonsSelecionados] =
        useState<string[]>([]);

    // === Persistência dos sons ===

    const configuracaoDeteccao =
    useConfiguracaoDeteccao();

    const persistenciaHabilitada =
        !isMobile &&
        ambienteConfirmado &&
        Boolean(obterToken()) &&
        Boolean(obterUsuario());

    const {
        eventos,
        ambiente,
        carregando,
        erro
    } = usePersistenciaSons(
        monitoramento,
        ambienteAtual,
        tipoAmbiente,
        persistenciaHabilitada,
        configuracaoDeteccao.confiancaMinima
    );

    const [idsExcluidos, setIdsExcluidos] =
        useState<number[]>([]);

    const [erroOperacao, setErroOperacao] =
        useState<string | null>(null);

    const [excluindo, setExcluindo] =
        useState(false);

    // Transformar os eventos do backend para o formato
    // utilizado pela tela de histórico.

    const eventosVisiveis = eventos.filter(
        evento => !idsExcluidos.includes(evento.id)
    );

    const historico = eventosVisiveis.map(evento => ({

        id: String(evento.id),

        name: evento.tipoSom.nomeSom,

        timestamp: formatarDataHora(evento.dataHora),

        confidence: `${Math.round(evento.confianca)}%`,

        level: 'Não classificado',

        environment: evento.ambiente.nomeAmbiente
    }));

    const ambientesDisponiveis = Array.from(
        new Set([
            ambienteAtual,
            ...eventosVisiveis.map(
                evento => evento.ambiente.nomeAmbiente
            )
        ])
    );

    // === Alertas ===

    const [alertaAtivo, setAlertaAtivo] = useState<{
        id?: number;
        environment?: string;
        soundName: string;
        confidence: string;
        time: string;
        icon?: string;
    } | null>(null);

    const eventosVistos = useRef<{
        chave: string;
        ids: Set<number>;
    } | null>(null);

    useEffect(() => {

        const token = obterToken();

        if (
            !persistenciaHabilitada ||
            carregando ||
            !ambiente ||
            !token ||
            ambiente.nomeAmbiente !== ambienteAtual
        ) {
            eventosVistos.current = null;
            return;
        }

        const chave = `${token}:${ambiente.id}`;

        if (eventosVistos.current?.chave !== chave) {

            eventosVistos.current = {
                chave,
                ids: new Set(eventos.map(evento => evento.id))
            };

            return;
        }

        const vistos = eventosVistos.current.ids;

        const novos = eventos.filter(
            evento => !vistos.has(evento.id)
        );

        novos.forEach(evento => vistos.add(evento.id));

        if (!monitoramento.ativo || isMobile) return;

        const novo = novos.find(
            evento => evento.ambiente.id === ambiente.id
        );

        if (!novo) return;

        setAlertaAtivo(anterior => anterior ?? {
            id: novo.id,
            soundName: novo.tipoSom.nomeSom,
            confidence: `${Math.round(novo.confianca)}%`,
            time: formatarDataHora(novo.dataHora),
            environment: novo.ambiente.nomeAmbiente,
            icon: getSoundIcon(novo.tipoSom.nomeSom)
        });

    }, [
        eventos,
        ambiente,
        ambienteAtual,
        carregando,
        persistenciaHabilitada,
        monitoramento.ativo,
        isMobile
    ]);

    // === Menu e modal ===

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    // === Detalhes mobile ===

    const [
        detalhesAlertaSelecionado,
        setDetalhesAlertaSelecionado
    ] = useState<{
        title: string;
        confidence: string;
        dateOrTime: string;
        environment?: string;
    } | null>(null);

    // === Detalhes desktop ===

    const [
        detalhesAlertaDesktop,
        setDetalhesAlertaDesktop
    ] = useState<{
        id?: number;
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

    // === Autenticação ===

    const finalizarAutenticacao = () => {

        const usuario = obterUsuario();

        if (!usuario) return;

        setUserName(obterNomeCompleto());
        setUserEmail(usuario.email);

        setAmbienteConfirmado(false);

        setIdsExcluidos([]);
        setErroOperacao(null);

        setTelaAtual('select-env');
    };

    // === Logout ===

    const realizarLogout = () => {

        encerrarSessao();

        void monitoramento.parar();

        setAlertaAtivo(null);
        setDetalhesAlertaSelecionado(null);
        setDetalhesAlertaDesktop(null);

        setUserName('');
        setUserEmail('');

        setAmbienteEscolhido('casa');
        setNomeOutro('');
        setAmbienteConfirmado(false);

        setIdsExcluidos([]);
        setErroOperacao(null);
        setExcluindo(false);

        setIsSidebarOpen(false);
        setIsModalOpen(false);

        setTelaAtual('login');
    };

    const irParaLogin = () =>
        setTelaAtual('login');

    // === Trocar ambiente ===

    const configurarAmbiente = async (
        novoAmbiente: string = ambienteAtual
    ) => {

        const token = obterToken();

        if (!token) return;

        try {
            await monitoramento.parar();

            if (obterToken() !== token) return;

            const tipo = novoAmbiente === ambienteAtual
                ? tipoAmbiente
                : obterTipoAmbiente(novoAmbiente);

            setAmbienteConfirmado(false);
            setAlertaAtivo(null);
            setSonsSelecionados([]);
            setAmbienteEscolhido(tipo);
            setNomeOutro(tipo === 'outro' ? novoAmbiente : '');

            setTelaAtual('select-env');

        } catch {
            setErroOperacao('Não foi possível trocar o ambiente.');
        }
    };

    const alterarAmbiente = (nome: string) => {
        if (nome.trim() && nome !== ambienteAtual) {
            void configurarAmbiente(nome);
        }
    };
    // === Excluir evento real ===

    const excluirEventoSelecionado = async () => {

        const id = detalhesAlertaDesktop?.id;

        const token = obterToken();

        if (excluindo) return;

        if (!id || !token) {

            setErroOperacao(
                'Não foi possível identificar o evento.'
            );

            return;
        }

        setExcluindo(true);
        setErroOperacao(null);

        try {

            await excluirEvento(id);

            if (obterToken() !== token) return;

            setIdsExcluidos(anteriores => [
                ...anteriores,
                id
            ]);

            setDetalhesAlertaDesktop(null);

            setTelaAtual('historico-alertas');

        } catch (exception) {

            if (obterToken() !== token) return;

            setErroOperacao(
                exception instanceof Error
                    ? exception.message
                    : 'Erro ao excluir evento.'
            );

        } finally {

            if (obterToken() === token) {
                setExcluindo(false);
            }
        }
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

        if (pagina === 'inicio' || pagina === 'home') {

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
    // DESKTOP
    // =========================================

    const renderDesktop = () => {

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
                            id: alertaAtivo.id,
                            title: alertaAtivo.soundName,
                            confidence: alertaAtivo.confidence,
                            dateOrTime: alertaAtivo.time,
                            environment: alertaAtivo.environment || ambienteAtual
                        });

                        setAlertaAtivo(null);
                        setTelaAtual('detalhes-alerta');
                    }}

                    onNavigateToHome={() =>
                        navegarDesktop('home')
                    }

                    onNavigateToHistory={() =>
                        navegarDesktop('historico-alertas')
                    }

                    onNavigateToDetect={() =>
                        navegarDesktop('detected-sounds')
                    }

                    onNavigateToAlerts={() =>
                        navegarDesktop('alertas')
                    }

                    onLogout={realizarLogout}
                />
            );
        }

        // Splash

        if (telaAtual === 'splash') {

            return (
                <SplashScreenDesktop
                    onNext={() =>
                        setTelaAtual('onboarding')
                    }
                />
            );
        }

        // Onboarding

        if (telaAtual === 'onboarding') {

            return (
                <OnboardingDesktop
                    onFinish={irParaLogin}
                />
            );
        }

        // Login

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

        // Cadastro

        if (telaAtual === 'cadastro') {

            return (
                <SignupDesktop
                    onSignupSuccess={finalizarAutenticacao}
                    onGoToLogin={irParaLogin}
                />
            );
        }

        // Seleção de ambiente

        if (telaAtual === 'select-env') {

            return (
                <SelectEnvironmentDesktop
                    ambienteInicial={tipoAmbiente}
                    nomeInicial={nomeOutro}
                    onNext={(
                        ambiente: string,
                        outroTexto: string,
                        sons: string[]
                    ) => {

                        if (
                            ambiente === 'outro' &&
                            !outroTexto?.trim()
                        ) {

                            window.alert(
                                'Informe o nome do ambiente.'
                            );

                            return;
                        }

                        setAmbienteEscolhido(ambiente);
                        setSonsSelecionados(sons);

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

        // Personalização de ambiente

        if (telaAtual === 'customize-env') {

            return (
                <CustomizeEnvironmentDesktop
                    ambienteEscolhido={ambienteEscolhido}
                    nomePersonalizado={nomeOutro}
                    sonsSelecionados={sonsSelecionados}

                    onFinish={() => {

                        setAmbienteConfirmado(true);

                        setTelaAtual('home');
                    }}
                />
            );
        }

        // Home integrada à IA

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

        // Análise avançada

        if (telaAtual === 'analise-avancada') {

            return (
                <AdvancedAnalysisDesktop
                    eventos={eventosVisiveis}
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

        // Histórico REAL

        if (telaAtual === 'historico-alertas') {

            return (
                <AlertHistoryDesktop
                    userName={userName}
                    userEmail={userEmail}

                    environmentName={ambienteAtual}

                    availableEnvironments={
                        ambientesDisponiveis
                    }

                    detections={historico}

                    onChangeEnvironment={alterarAmbiente}

                    onBack={() =>
                        setTelaAtual('home')
                    }

                    onSelectAlert={(alerta) => {

                        setDetalhesAlertaDesktop({

                            id: Number(alerta.id),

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

        // Detector integrado à IA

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

        // Configurações

        if (telaAtual === 'configuracoes') {

    return (
        <SettingsDesktop
            onConfigurarAmbiente={() => void configurarAmbiente()}
            userName={userName}
            userEmail={userEmail}
            currentEnvironment={ambienteAtual}

            confiancaMinima={
                configuracaoDeteccao.confiancaMinima
            }

            salvandoConfianca={
                configuracaoDeteccao.salvando
            }

            erroConfianca={
                configuracaoDeteccao.erro
            }

            onAlterarConfianca={
                configuracaoDeteccao.alterarConfianca
            }

            onNavigate={navegarDesktop}
            onLogout={realizarLogout}
        />
    );
}

        // Alertas
        // A integração das notificações permanece pendente.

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

                            confidence:
                                alertaAtual.confidence,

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

        // Detalhes do evento

        if (telaAtual === 'detalhes-alerta') {

            if (!detalhesAlertaDesktop) {

                return (
                    <div className="p-8">
                        <p>Nenhum evento selecionado.</p>

                        <button
                            onClick={() =>
                                setTelaAtual('historico-alertas')
                            }
                        >
                            Voltar ao histórico
                        </button>
                    </div>
                );
            }

            return (
                <AlertDetailsDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    alert={detalhesAlertaDesktop}

                    onDeleteEvent={() =>
                        void excluirEventoSelecionado()
                    }

                    onBack={() =>
                        setTelaAtual('historico-alertas')
                    }

                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

        // Perfil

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

        // Sincronização offline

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

        // Sobre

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

        // Ajuda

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
    // MOBILE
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

                                    confidence:
                                        alertaAtivo.confidence,

                                    dateOrTime: alertaAtivo.time,

                                    environment: ambienteAtual
                                });

                                setAlertaAtivo(null);
                                setTelaAtual('detalhes-alerta');
                            }}
                        />

                    ) : (

                        <>

                            {telaAtual === 'splash' && (

                                <SplashScreen
                                    onNext={() =>
                                        setTelaAtual('onboarding1')
                                    }
                                />
                            )}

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

                            {telaAtual === 'cadastro' && (

                                <Signup
                                    onSignupSuccess={() =>
                                        setTelaAtual('select-env')
                                    }

                                    onGoToLogin={irParaLogin}
                                />
                            )}

                            {telaAtual === 'select-env' && (

                                <SelectEnvironment
                                    onNext={() =>
                                        setTelaAtual('customize-env')
                                    }
                                />
                            )}

                            {telaAtual === 'customize-env' && (

                                <CustomizeEnvironment
                                    onFinish={() =>
                                        setTelaAtual('home')
                                    }
                                />
                            )}

                            {telaAtual === 'detalhes-alerta' &&
                                detalhesAlertaSelecionado && (

                                <AlertDetails
                                    onBack={() =>
                                        setTelaAtual('historico-alertas')
                                    }

                                    onNavigate={handleNavigation}

                                    onDeleteEvent={() => {

                                        setDetalhesAlertaSelecionado(null);

                                        setTelaAtual(
                                            'historico-alertas'
                                        );
                                    }}

                                    mainAlert={
                                        detalhesAlertaSelecionado
                                    }
                                />
                            )}

                            {telaAtual === 'detectar-sons' && (

                                <SoundDetector
                                    onBack={() =>
                                        setTelaAtual('home')
                                    }

                                    onNavigate={handleNavigation}
                                />
                            )}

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

                                        setDetalhesAlertaSelecionado({

                                            title:
                                                alerta.name ||
                                                alerta.title ||
                                                'Som não identificado',

                                            confidence:
                                                alerta.confidence ||
                                                'Não informada',

                                            dateOrTime:
                                                alerta.time ||
                                                alerta.dateOrTime ||
                                                'Não informada',

                                            environment:
                                                ambienteAtual
                                        });

                                        setTelaAtual('detalhes-alerta');
                                    }}
                                />
                            )}

                            {telaAtual === 'filtros-historico' && (

                                <HistoryFilter
                                    onBack={() =>
                                        setTelaAtual('historico-alertas')
                                    }
                                />
                            )}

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

    if (isMobile) {
        return renderMobile();
    }

    // === Desktop e estado da persistência ===

    return (
        <>
            {renderDesktop()}

            {persistenciaHabilitada && (

                <div
                    role="status"
                    className="fixed bottom-4 left-4 z-50 max-w-sm"
                >

                    {(erro || erroOperacao) ? (

                        <div className="bg-red-100 border border-red-300 text-red-800 p-3 rounded-xl shadow-lg text-sm">

                            {erroOperacao || erro}

                            {erroOperacao && (

                                <button
                                    className="ml-2 underline"
                                    onClick={() =>
                                        setErroOperacao(null)
                                    }
                                >
                                    Fechar
                                </button>
                            )}

                        </div>

                    ) : carregando ? (

                        <div className="bg-white border border-gray-200 text-gray-700 p-3 rounded-xl shadow-lg text-sm">
                            Carregando ambiente e histórico...
                        </div>

                    ) : excluindo ? (

                        <div className="bg-white p-3 rounded-xl shadow-lg text-sm">
                            Excluindo evento...
                        </div>

                    ) : !ambiente ? (

                        <div className="bg-amber-100 text-amber-900 p-3 rounded-xl text-sm">
                            Persistência indisponível.
                        </div>

                    ) : null}

                </div>
            )}
        </>
    );
}

export default App;