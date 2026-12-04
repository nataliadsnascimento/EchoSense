import { classificarNivelSom } from './services/classificacaoNivel';
import { useAlertasFisicosMobile } from './hooks/useAlertasFisicosMobile';
import { useConfiguracaoDeteccao } from './hooks/useConfiguracaoDeteccao';
import { useState, useEffect, useRef } from 'react';

import { useMonitoramentoAudio } from './hooks/useMonitoramentoAudio.js';
import { usePersistenciaSons } from './hooks/usePersistenciaSons';

import {
    encerrarSessao,
    obterUsuario,
    obterNomeCompleto,
    obterToken,
    type UsuarioAutenticado
} from './services/autenticacao';

import {
    lerPreferenciasPiscarTela,
    notificarMonitorAdicional
} from './services/preferenciasAlerta';

import { excluirEvento } from './services/eventosSonoros';
import { getSoundIconComponent } from './components/SoundIcon';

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
import { AlertHistoryDesktop } from './pages/desktop/AlertHistoryDesktop';
import { AlertDetectedDesktop, type DetectedAlertData } from './pages/desktop/AlertDetectedDesktop';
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
import { HistoryFilter, filtrarEventosMobile } from './pages/mobile/HistoryFilter';
import type { FiltrosMobile } from './pages/mobile/HistoryFilter';
import type { EventoSonoroResponse } from './services/eventosSonoros';
import { MobileSettings } from './pages/mobile/MobileSettings';
import { OfflineSync } from './pages/mobile/OfflineSync';
import { AlertDetails } from './components/AlertDetails';

// === Componentes globais ===

import { Sidebar } from './components/Sidebar';
import { ConfirmModal } from './components/ConfirmModal';

// === Funções auxiliares ===

const CORES_FREQUENCIA = [
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-violet-400',
    'bg-indigo-400',
    'bg-sky-400'
];

function calcularSonsMaisFrequentes(
    eventosBase: EventoSonoroResponse[],
    limite = 5
): { name: string; percentage: number; color: string }[] {
    if (eventosBase.length === 0) return [];

    const contagem = new Map<string, number>();

    for (const evento of eventosBase) {
        const nome = evento.tipoSom?.nomeSom?.trim();
        if (!nome) continue;
        contagem.set(nome, (contagem.get(nome) ?? 0) + 1);
    }

    const total = Array.from(contagem.values()).reduce((acc, qtd) => acc + qtd, 0);
    if (total === 0) return [];

    return Array.from(contagem.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limite)
        .map(([name, quantidade], index) => ({
            name,
            percentage: Math.round((quantidade / total) * 100),
            color: CORES_FREQUENCIA[index % CORES_FREQUENCIA.length]
        }));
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

    useEffect(() => {
        try {
            const salvo = localStorage.getItem('@echosense:preferencias_usuario');
            if (salvo) {
                const { altoContraste } = JSON.parse(salvo);
                document.documentElement.classList.toggle('alto-contraste', Boolean(altoContraste));
            }
        } catch {
        }
    }, []);


    // === Navegação ===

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

    // === Usuário ===

    const usuarioInicial = obterUsuario();

    const [userName, setUserName] = useState(
        usuarioInicial ? obterNomeCompleto() : ''
    );
    const [userEmail, setUserEmail] = useState(
        usuarioInicial ? usuarioInicial.email : ''
    );

    const handleAtualizarUsuario = (atualizado: UsuarioAutenticado) => {
        const nomeCompleto = [atualizado.nome, atualizado.sobrenome].filter(Boolean).join(' ');
        setUserName(nomeCompleto);
        setUserEmail(atualizado.email);
    };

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
        ambienteConfirmado &&
        Boolean(obterToken()) &&
        Boolean(obterUsuario());

    const {
        eventos,
        ambiente,
        pendentesSincronizacao,
        itensPendentesSincronizacao,
        sincronizarAgora,
        idsAlertaveis,
        sinalAlertaFisico,
        carregando,
        erro
    } = usePersistenciaSons(
        monitoramento,
        ambienteAtual,
        tipoAmbiente,
        persistenciaHabilitada,
        configuracaoDeteccao.confiancaMinima
    );

    useEffect(() => {

        const handleOnline = () => {
            if (persistenciaHabilitada && pendentesSincronizacao > 0) {
                void sincronizarAgora();
            }
        };

        window.addEventListener('online', handleOnline);

        return () =>
            window.removeEventListener('online', handleOnline);

    }, [persistenciaHabilitada, pendentesSincronizacao, sincronizarAgora]);

    const [idsExcluidos, setIdsExcluidos] =
        useState<number[]>([]);

    const [erroOperacao, setErroOperacao] =
        useState<string | null>(null);

    const [excluindo, setExcluindo] =
        useState(false);

    const [mostrarAvisoPendentes, setMostrarAvisoPendentes] =
        useState(false);

    useEffect(() => {
        if (!persistenciaHabilitada || pendentesSincronizacao <= 0) {
            setMostrarAvisoPendentes(false);
            return;
        }

        setMostrarAvisoPendentes(true);

        const timer = window.setTimeout(() => {
            setMostrarAvisoPendentes(false);
        }, 4000);

        return () => window.clearTimeout(timer);
    }, [persistenciaHabilitada, pendentesSincronizacao]);

    const eventosVisiveis = (Array.isArray(eventos) ? eventos : []).filter(
        (evento): evento is EventoSonoroResponse =>
            Boolean(evento) &&
            !(Array.isArray(idsExcluidos) && idsExcluidos.includes(evento.id)) &&
            Boolean(evento.tipoSom?.nomeSom) &&
            Boolean(evento.ambiente?.nomeAmbiente)
    );

    const historico = eventosVisiveis.map(evento => ({

        id: String(evento.id),

        name: evento.tipoSom?.nomeSom ?? 'Som não identificado',

        timestamp: formatarDataHora(evento.dataHora),

        confidence: `${Math.round(evento.confianca)}%`,

        level: classificarNivelSom(evento.tipoSom?.nomeSom ?? ''),

        environment: evento.ambiente?.nomeAmbiente ?? ambienteAtual
    }));

    const ambientesDisponiveis = Array.from(
        new Set([
            ambienteAtual,
            ...eventosVisiveis.map(
                evento => evento.ambiente?.nomeAmbiente ?? ambienteAtual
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
        icon?: React.ReactNode;
    } | null>(null);

    const [estourarAlertaDesktop, setEstourarAlertaDesktop] = useState(false);
    const [filaAlertasDesktop, setFilaAlertasDesktop] = useState<DetectedAlertData[]>([]);

    const [idsAlertasReconhecidos, setIdsAlertasReconhecidos] = useState<string[]>([]);

    const alertasFisicos = useAlertasFisicosMobile(
        isMobile && persistenciaHabilitada,
        sinalAlertaFisico
    );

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
                ids: new Set(
                    (Array.isArray(eventos) ? eventos : [])
                        .filter(Boolean)
                        .map(evento => evento.id)
                )
            };

            return;
        }

        const vistos = eventosVistos.current.ids;

        const novos = (Array.isArray(eventos) ? eventos : []).filter(
            (evento): evento is EventoSonoroResponse =>
                Boolean(evento) && !vistos.has(evento.id)
        );

        novos.forEach(evento => vistos.add(evento.id));

        if (!monitoramento.ativo) return;

        const novo = novos.find(
            evento =>
                (idsAlertaveis.has(evento.id) ||
                    (configuracaoDeteccao.confiancaMinima !== null &&
                        evento.confianca >= configuracaoDeteccao.confiancaMinima)) &&
                (!evento.ambiente?.id || evento.ambiente.id === ambiente.id)
        );

        if (!novo) return;

        const nomeDoSom = novo.tipoSom?.nomeSom ?? 'Som detectado';
        const confiancaFormatada = `${Math.round(novo.confianca)}%`;
        const horarioFormatado = formatarDataHora(novo.dataHora);
        const nomeAmbienteEvento = novo.ambiente?.nomeAmbiente || ambienteAtual;

        setAlertaAtivo(anterior => anterior ?? {
            id: novo.id,
            soundName: nomeDoSom,
            confidence: confiancaFormatada,
            time: horarioFormatado,
            environment: nomeAmbienteEvento,
            icon: getSoundIconComponent(nomeDoSom, 18)
        });

        if (!isMobile) {
            const alertaDesktop: DetectedAlertData = {
                id: String(novo.id),
                sound: nomeDoSom,
                confidence: Math.round(novo.confianca),
                time: horarioFormatado,
                environment: nomeAmbienteEvento,
                description: `Som de ${nomeDoSom} detectado no ambiente ${nomeAmbienteEvento}.`
            };

            setFilaAlertasDesktop(anteriores =>
                anteriores.some(item => item.id === alertaDesktop.id)
                    ? anteriores
                    : [alertaDesktop, ...anteriores]
            );
            setEstourarAlertaDesktop(true);

            const prefs = lerPreferenciasPiscarTela();
            if (prefs.piscarTelaAdicional) {
                notificarMonitorAdicional(nomeDoSom, confiancaFormatada);
            }
        }

    }, [
        eventos,
        idsAlertaveis,
        ambiente,
        ambienteAtual,
        carregando,
        persistenciaHabilitada,
        monitoramento.ativo,
        configuracaoDeteccao.confiancaMinima,
        isMobile
    ]);

    // === Menu e modal ===

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [filtrosMobile, setFiltrosMobile] = useState<FiltrosMobile>({
        periodo: 'todos',
        categoria: 'Todos'
    });

    // === Detalhes mobile ===

    const [detalhesAlertaSelecionado, setDetalhesAlertaSelecionado] = useState<{
        id?: number;
        icon?: React.ReactNode;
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
        setFiltrosMobile({ periodo: 'todos', categoria: 'Todos' });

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
        setEstourarAlertaDesktop(false);
        setFilaAlertasDesktop([]);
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
            setEstourarAlertaDesktop(false);
            setFilaAlertasDesktop([]);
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

    const excluirEventoSelecionado = async (id = detalhesAlertaDesktop?.id) => {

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
                ...(Array.isArray(anteriores) ? anteriores : []),
                id
            ]);

            setDetalhesAlertaDesktop(null);
            setDetalhesAlertaSelecionado(null);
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
        setIsSidebarOpen(false);

        if (tab === 'inicio' || tab === 'home') {
            setTelaAtual('home');

        } else if (tab === 'detectar' || tab === 'detectar-sons') {
            setTelaAtual('detectar-sons');

        } else if (tab === 'historico' || tab === 'historico-alertas') {
            setTelaAtual('historico-alertas');

        } else if (tab === 'alertas' || tab === 'detected-sounds') {
            setTelaAtual('detected-sounds');

        } else if (tab === 'perfil' || tab === 'configuracoes') {
            setTelaAtual('perfil');

        } else if (tab === 'sincronizacao-offline' || tab === 'sobre' || tab === 'ajuda') {
            setTelaAtual(tab);
        }
    };

    // === Navegação desktop ===

    const navegarDesktop = (pagina: string) => {

        setAlertaAtivo(null);
        setEstourarAlertaDesktop(false);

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

        if (estourarAlertaDesktop || alertaAtivo) {
            const alertaFallback: DetectedAlertData | null = alertaAtivo
                ? {
                    id: String(alertaAtivo.id ?? Date.now()),
                    sound: alertaAtivo.soundName,
                    confidence: alertaAtivo.confidence,
                    time: alertaAtivo.time,
                    environment: alertaAtivo.environment || ambienteAtual,
                    description: `Som de ${alertaAtivo.soundName} detectado no ambiente ${alertaAtivo.environment || ambienteAtual}.`
                }
                : null;

            const listaFila = filaAlertasDesktop.length > 0
                ? filaAlertasDesktop
                : alertaFallback
                    ? [alertaFallback]
                    : [];

            return (
                <AlertDetectedDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}
                    alert={listaFila[0] ?? alertaFallback}
                    pendingAlerts={listaFila.slice(1)}
                    onAcknowledge={(alertId) => {
                        setIdsAlertasReconhecidos(anteriores =>
                            anteriores.includes(alertId) ? anteriores : [...anteriores, alertId]
                        );
                        setFilaAlertasDesktop(anteriores => {
                            const restantes = anteriores.filter(item => item.id !== alertId);
                            if (restantes.length === 0) {
                                setEstourarAlertaDesktop(false);
                                setAlertaAtivo(null);
                                setTelaAtual('home');
                            } else if (alertaAtivo && String(alertaAtivo.id) === alertId) {
                                setAlertaAtivo({
                                    id: Number(restantes[0].id) || undefined,
                                    soundName: restantes[0].sound,
                                    confidence: typeof restantes[0].confidence === 'number'
                                        ? `${restantes[0].confidence}%`
                                        : restantes[0].confidence,
                                    time: restantes[0].time,
                                    environment: restantes[0].environment || ambienteAtual,
                                    icon: getSoundIconComponent(restantes[0].sound, 18)
                                });
                            }
                            return restantes;
                        });
                    }}
                    onViewDetails={(alertaAtual) => {
                        setDetalhesAlertaDesktop({
                            id: Number(alertaAtual.id),
                            title: alertaAtual.sound,
                            confidence: alertaAtual.confidence,
                            dateOrTime: alertaAtual.time,
                            environment: alertaAtual.environment || ambienteAtual
                        });
                        setEstourarAlertaDesktop(false);
                        setAlertaAtivo(null);
                        setTelaAtual('detalhes-alerta');
                    }}
                    onNavigate={(pagina) => {
                        setEstourarAlertaDesktop(false);
                        setAlertaAtivo(null);
                        navegarDesktop(pagina);
                    }}
                    onNavigateToHistory={() => {
                        setEstourarAlertaDesktop(false);
                        setAlertaAtivo(null);
                        navegarDesktop('historico-alertas');
                    }}
                    onLogout={realizarLogout}
                />
            );
        }

        if (telaAtual === 'splash') {

            return (
                <SplashScreenDesktop
                    onNext={() =>
                        setTelaAtual('onboarding')
                    }
                />
            );
        }

        if (telaAtual === 'onboarding') {

            return (
                <OnboardingDesktop
                    onFinish={irParaLogin}
                />
            );
        }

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

        if (telaAtual === 'cadastro') {

            return (
                <SignupDesktop
                    onSignupSuccess={finalizarAutenticacao}
                    onGoToLogin={irParaLogin}
                />
            );
        }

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

        if (telaAtual === 'home') {

            const eventosDoAmbiente = eventosVisiveis.filter(
                evento =>
                    configuracaoDeteccao.confiancaMinima !== null &&
                    evento.confianca >= configuracaoDeteccao.confiancaMinima &&
                    evento.ambiente?.id === ambiente?.id
            );

            const sonsFrequentesHome = calcularSonsMaisFrequentes(eventosDoAmbiente);

            return (
                <HomeDesktop
                    alerts={eventosDoAmbiente
                        .sort((a, b) => b.id - a.id)
                        .slice(0, 5)
                        .map(evento => ({
                            id: String(evento.id),
                            sound: evento.tipoSom.nomeSom,
                            time: formatarDataHora(evento.dataHora),
                            confidence: `${Math.round(evento.confianca)}%`,
                            level: classificarNivelSom(evento.tipoSom.nomeSom)
                        }))}
                    frequentSounds={sonsFrequentesHome}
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

        if (telaAtual === 'alertas') {

            const filaAlertas = eventosVisiveis
                .filter(evento =>
                    evento.ambiente?.id === ambiente?.id &&
                    !idsAlertasReconhecidos.includes(String(evento.id)) &&
                    (configuracaoDeteccao.confiancaMinima === null ||
                        evento.confianca >= configuracaoDeteccao.confiancaMinima)
                )
                .sort((a, b) => b.id - a.id)
                .map(evento => ({
                    id: String(evento.id),
                    sound: evento.tipoSom.nomeSom,
                    confidence: evento.confianca,
                    time: formatarDataHora(evento.dataHora),
                    environment: evento.ambiente?.nomeAmbiente || ambienteAtual,
                    description: `Som de ${evento.tipoSom.nomeSom} detectado no ambiente ${evento.ambiente?.nomeAmbiente || ambienteAtual}.`
                }));

            const [alertaPrincipal, ...restanteDaFila] = filaAlertas;

            return (
                <AlertDetectedDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}

                    alert={alertaPrincipal ?? null}
                    pendingAlerts={restanteDaFila}

                    onAcknowledge={(alertId) => {
                        setIdsAlertasReconhecidos(anteriores =>
                            anteriores.includes(alertId) ? anteriores : [...anteriores, alertId]
                        );
                    }}

                    onViewDetails={(alertaAtual) => {
                        setDetalhesAlertaDesktop({
                            id: Number(alertaAtual.id),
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

        if (telaAtual === 'perfil') {

            return (
                <UserProfileDesktop
                    userName={userName}
                    userEmail={userEmail}
                    currentEnvironment={ambienteAtual}
                    confiancaMinima={configuracaoDeteccao.confiancaMinima}
                    salvandoConfianca={configuracaoDeteccao.salvando}
                    erroConfianca={configuracaoDeteccao.erro}
                    onAlterarConfianca={configuracaoDeteccao.alterarConfianca}
                    onAtualizarUsuario={handleAtualizarUsuario}
                    onNavigate={navegarDesktop}
                    onLogout={realizarLogout}
                />
            );
        }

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

        const eventosFiltrados = filtrarEventosMobile(
            eventosVisiveis,
            filtrosMobile
        );

        const listaAlertas = eventosVisiveis
            .filter(e => e.ambiente?.nomeAmbiente === ambienteAtual)
            .map(e => {
                const nomeSom = e.tipoSom?.nomeSom ?? 'Som detectado';
                return {
                    id: e.id,
                    name: nomeSom,
                    confidence: `${Math.round(e.confianca)}%`,
                    time: formatarDataHora(e.dataHora),
                    icon: getSoundIconComponent(nomeSom, 18)
                };
            });

        const eventosPendentesMobile = itensPendentesSincronizacao.map((item) => {
            const tituloLimpo = item.registro
                .replace(/^EVENTO_SONORO:/, '')
                .trim();

            const dataObj = new Date(item.dataAlteracao);
            const horaFormatada = Number.isNaN(dataObj.getTime())
                ? item.dataAlteracao
                : dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            const dataFormatada = Number.isNaN(dataObj.getTime())
                ? 'Pendente'
                : dataObj.toLocaleDateString('pt-BR');

            return {
                id: item.id,
                name: tituloLimpo || 'Detecção offline',
                time: horaFormatada,
                date: dataFormatada,
                icon: getSoundIconComponent(tituloLimpo, 18)
            };
        });

        const pronto =
            persistenciaHabilitada &&
            !carregando &&
            !!ambiente &&
            !erro &&
            configuracaoDeteccao.confiancaMinima !== null;

        const abrirDetalhes = (evento: EventoSonoroResponse) => {

            const nomeSom = evento.tipoSom?.nomeSom ?? 'Som detectado';

            setDetalhesAlertaSelecionado({
                id: evento.id,
                title: nomeSom,
                confidence: `${Math.round(evento.confianca)}%`,
                dateOrTime: formatarDataHora(evento.dataHora),
                environment: evento.ambiente?.nomeAmbiente ?? ambienteAtual,
                icon: getSoundIconComponent(nomeSom, 18)
            });

            setDetalhesAlertaDesktop({
                id: evento.id,
                title: nomeSom,
                confidence: evento.confianca,
                dateOrTime: formatarDataHora(evento.dataHora),
                environment: evento.ambiente?.nomeAmbiente ?? ambienteAtual
            });

            setAlertaAtivo(null);
            setTelaAtual('detalhes-alerta');
        };

        return (
            <main className="bg-gray-950 min-h-dvh w-full flex items-center justify-center">

                <div className="w-full max-w-[412px] h-dvh max-h-[900px] bg-[#F8F7FA] shadow-2xl overflow-hidden flex flex-col relative">

                    {alertaAtivo ? (

                        <AlertScreen
                            soundName={alertaAtivo.soundName}
                            confidence={alertaAtivo.confidence}
                            time={alertaAtivo.time}

                            onDismiss={() => setAlertaAtivo(null)}

                            onViewDetails={() => {
                                const evento = eventosVisiveis.find(
                                    e => e.id === alertaAtivo.id
                                );

                                if (evento) {
                                    abrirDetalhes(evento);
                                } else {
                                    setAlertaAtivo(null);
                                    setTelaAtual('historico-alertas');
                                }
                            }}
                        />

                    ) : (

                        <>

                            {telaAtual === 'splash' && (
                                <SplashScreen
                                    onNext={() => setTelaAtual('onboarding1')}
                                />
                            )}

                            {(telaAtual === 'onboarding1' || telaAtual === 'onboarding') && (
                                <Onboarding1
                                    onNext={() => setTelaAtual('onboarding2')}
                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding2' && (
                                <Onboarding2
                                    onNext={() => setTelaAtual('onboarding3')}
                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding3' && (
                                <Onboarding3
                                    onNext={() => setTelaAtual('onboarding4')}
                                    onSkip={irParaLogin}
                                />
                            )}

                            {telaAtual === 'onboarding4' && (
                                <Onboarding4 onFinish={irParaLogin}/>
                            )}

                            {telaAtual === 'login' && (
                                <Login
                                    onLoginSuccess={finalizarAutenticacao}
                                    onGoToSignup={() => setTelaAtual('cadastro')}
                                />
                            )}

                            {telaAtual === 'cadastro' && (
                                <Signup
                                    onSignupSuccess={finalizarAutenticacao}
                                    onGoToLogin={irParaLogin}
                                />
                            )}

                            {telaAtual === 'select-env' && (
                                <SelectEnvironment
                                    ambienteInicial={tipoAmbiente}
                                    nomeInicial={nomeOutro}
                                    onNext={(tipo, nome) => {
                                        setAmbienteEscolhido(tipo);
                                        setNomeOutro(nome);
                                        setTelaAtual('customize-env');
                                    }}
                                />
                            )}

                            {telaAtual === 'customize-env' && (
                                <CustomizeEnvironment
                                    tipo={tipoAmbiente}
                                    nome={ambienteAtual}
                                    onFinish={() => {
                                        setAmbienteConfirmado(true);
                                        setTelaAtual('home');
                                    }}
                                />
                            )}

                            {telaAtual === 'home' && (
                                <Home
                                    userName={userName}
                                    ambiente={ambienteAtual}
                                    eventos={eventosVisiveis}
                                    monitoramento={monitoramento}
                                    pronto={pronto}
                                    pendentesSincronizacao={pendentesSincronizacao}
                                    onConfigurarAmbiente={() => void configurarAmbiente()}
                                    onOpenSidebar={() => setIsSidebarOpen(true)}
                                    onNavigateToDetect={() => setTelaAtual('detectar-sons')}
                                    onNavigateToHistory={() => setTelaAtual('historico-alertas')}
                                    onNavigate={handleNavigation}
                                />
                            )}

                            {telaAtual === 'detectar-sons' && (
                                <SoundDetector
                                    monitoramento={monitoramento}
                                    pronto={pronto}
                                    onBack={() => setTelaAtual('home')}
                                    onNavigate={handleNavigation}
                                />
                            )}

                            {(telaAtual === 'detected-sounds' || telaAtual === 'alertas') && (
                                <DetectedSounds
                                    soundsList={listaAlertas}
                                    onBack={() => setTelaAtual('home')}
                                    onNavigate={handleNavigation}
                                    onSelectAlert={item => {
                                        const evento = eventosVisiveis.find(
                                            e => e.id === Number(item.id)
                                        );

                                        if (evento) abrirDetalhes(evento);
                                    }}
                                />
                            )}

                            {telaAtual === 'historico-alertas' && (
                                <AlertHistory
                                    eventos={eventosFiltrados}
                                    onBack={() => setTelaAtual('home')}
                                    onOpenFilter={() => setTelaAtual('filtros-historico')}
                                    onNavigate={handleNavigation}
                                    onSelectAlert={abrirDetalhes}
                                />
                            )}

                            {telaAtual === 'filtros-historico' && (
                                <HistoryFilter
                                    eventos={eventosVisiveis}
                                    filtros={filtrosMobile}
                                    onBack={() => setTelaAtual('historico-alertas')}
                                    onApply={f => {
                                        setFiltrosMobile(f);
                                        setTelaAtual('historico-alertas');
                                    }}
                                />
                            )}

                            {telaAtual === 'detalhes-alerta' && (
                                <AlertDetails
                                    mainAlert={detalhesAlertaSelecionado ?? (
                                        detalhesAlertaDesktop
                                            ? {
                                                ...detalhesAlertaDesktop,
                                                confidence: String(detalhesAlertaDesktop.confidence)
                                            }
                                            : undefined
                                    )}
                                    onBack={() => setTelaAtual('historico-alertas')}
                                    onNavigate={handleNavigation}
                                    onDeleteEvent={() =>
                                        void excluirEventoSelecionado(
                                            detalhesAlertaSelecionado?.id ??
                                            detalhesAlertaDesktop?.id
                                        )
                                    }
                                />
                            )}

                            {(telaAtual === 'perfil' || telaAtual === 'configuracoes') && (
                                <MobileSettings
                                    alertasFisicos={alertasFisicos}
                                    nome={userName}
                                    email={userEmail}
                                    ambiente={ambienteAtual}
                                    confianca={configuracaoDeteccao.confiancaMinima}
                                    salvando={configuracaoDeteccao.salvando}
                                    erro={configuracaoDeteccao.erro}
                                    onAlterar={configuracaoDeteccao.alterarConfianca}
                                    onAtualizarUsuario={handleAtualizarUsuario}
                                    onConfigurar={() => void configurarAmbiente()}
                                    onVoltar={() => setTelaAtual('home')}
                                    onNavigate={handleNavigation}
                                    onSair={realizarLogout}
                                />
                            )}

                            {telaAtual === 'sincronizacao-offline' && (
                                <OfflineSync
                                    onBack={() => setTelaAtual('home')}
                                    onNavigate={handleNavigation}
                                    eventosPendentes={eventosPendentesMobile}
                                    onSyncComplete={() => {
                                        void sincronizarAgora();
                                    }}
                                />
                            )}

                            {['analise-avancada', 'sobre', 'ajuda'].includes(telaAtual) && (

                                <div className="p-5 text-gray-800">

                                    <p>
                                        Esta tela ainda não está disponível no modo mobile.
                                    </p>

                                    <button
                                        className="text-[#5D4A88] mt-3"
                                        onClick={() => setTelaAtual('home')}
                                    >
                                        Voltar
                                    </button>

                                </div>

                            )}

                            <Sidebar
                                isOpen={isSidebarOpen}
                                onClose={() => setIsSidebarOpen(false)}
                                onNavigate={handleNavigation}
                                activePage={telaAtual}
                                pendentesSincronizacao={pendentesSincronizacao}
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
                                onCancel={() => setIsModalOpen(false)}
                            />

                        </>

                    )}

                    {persistenciaHabilitada && (erro || erroOperacao || configuracaoDeteccao.erro) && (

                        <div role="alert" className="absolute bottom-16 left-2 right-2 bg-red-100 text-red-800 p-3 rounded-xl text-xs z-40">

                            {erroOperacao || erro || configuracaoDeteccao.erro}

                            {erroOperacao && (
                                <button
                                    onClick={() => setErroOperacao(null)}
                                    className="ml-2 underline"
                                >
                                    Fechar
                                </button>
                            )}

                        </div>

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

                    {(erro || erroOperacao || configuracaoDeteccao.erro) ? (

                        <div className="bg-red-100 border border-red-300 text-red-800 p-3 rounded-xl shadow-lg text-sm">

                            {erroOperacao || erro || configuracaoDeteccao.erro}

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

                    ) : mostrarAvisoPendentes && pendentesSincronizacao > 0 ? (

                        <div className="bg-amber-100 border border-amber-300 text-amber-900 p-3 rounded-xl shadow-lg text-sm">
                            {pendentesSincronizacao} registro(s) pendente(s) de sincronização.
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