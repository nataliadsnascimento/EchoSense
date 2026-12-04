import { useState } from 'react';

import {
    Bell,
    ChevronDown,
    ChevronRight,
    Cloud,
    Flashlight,
    House,
    Monitor,
    UserRound,
    Vibrate
} from 'lucide-react';

import { SidebarDesktop } from '../../components/SidebarDesktop';
import {
    lerPreferenciasPiscarTela,
    notificarMonitorAdicional,
    salvarPreferenciasPiscarTela
} from '../../services/preferenciasAlerta';

interface SettingsDesktopProps {
    onConfigurarAmbiente?: () => void;
    userName?: string;
    userEmail?: string;
    currentEnvironment?: string;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;

    confiancaMinima?: number | null;
    salvandoConfianca?: boolean;
    erroConfianca?: string | null;
    onAlterarConfianca?: (valor: number) => void;
}

type ChaveAlerta =
    | 'flash'
    | 'vibracao'
    | 'piscarTela'
    | 'piscarTelaExtra';

const dispositivos = [
    {
        id: 'flash' as const,
        titulo: 'Flash/LED',
        etiqueta: 'Hardware',
        descricao: 'Piscar o LED do celular sincronizado ao detectar sons',
        Icone: Flashlight
    },
    {
        id: 'vibracao' as const,
        titulo: 'Vibração',
        etiqueta: 'Mobile',
        descricao: 'Vibrar no smartphone ou relógio conectado',
        Icone: Vibrate
    },
    {
        id: 'piscarTela' as const,
        titulo: 'Piscar tela',
        etiqueta: 'Desktop',
        descricao: 'Sinal visual em tela cheia no monitor atual',
        Icone: Monitor
    },
    {
        id: 'piscarTelaExtra' as const,
        titulo: 'Piscar tela',
        etiqueta: 'Desktop',
        descricao: 'Sinal visual em tela cheia no monitor adicional',
        Icone: Monitor
    }
];

interface InterruptorProps {
    ligado: boolean;
    aoAlterar: () => void;
    rotulo: string;
}

function Interruptor({
    ligado,
    aoAlterar,
    rotulo
}: InterruptorProps) {

    return (
        <button
            type="button"
            role="switch"
            aria-label={rotulo}
            aria-checked={ligado}
            onClick={aoAlterar}
            className={`relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                ligado
                    ? 'bg-[#6C47FF]'
                    : 'bg-[#2C2747]'
            }`}
        >
            <span
                className={`absolute top-[2px] h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                    ligado
                        ? 'left-[18px]'
                        : 'left-[2px]'
                }`}
            />
        </button>
    );
}

export function SettingsDesktop({
    onConfigurarAmbiente,
    userName = '',
    userEmail = '',
    currentEnvironment,
    onNavigate,
    onLogout,
    confiancaMinima = null,
    salvandoConfianca = false,
    erroConfianca = null,
    onAlterarConfianca
}: SettingsDesktopProps) {



    const confiancas = [
        50,
        60,
        70,
        80,
        90
    ];

    // Sincronização ainda pendente de integração

    const [
        sincronizacao,
        setSincronizacao
    ] = useState(true);

    // Preferências de alertas ainda locais

    const prefsSalvas = lerPreferenciasPiscarTela();

    const [alertas, setAlertas] =
        useState<Record<ChaveAlerta, boolean>>({
            flash: true,
            vibracao: true,
            piscarTela: prefsSalvas.piscarTelaAtual,
            piscarTelaExtra: prefsSalvas.piscarTelaAdicional
        });

    const [testePiscandoAtual, setTestePiscandoAtual] = useState(false);

    const [aviso, setAviso] =
        useState('');

    function alterarAlerta(id: ChaveAlerta) {
        const proximoValor = !alertas[id];

        setAlertas(anteriores => ({
            ...anteriores,
            [id]: proximoValor
        }));

        if (id === 'piscarTela') {
            salvarPreferenciasPiscarTela({ piscarTelaAtual: proximoValor });
        } else if (id === 'piscarTelaExtra') {
            salvarPreferenciasPiscarTela({ piscarTelaAdicional: proximoValor });
            if (proximoValor) {
                notificarMonitorAdicional('Teste de monitor adicional', '98%');
            }
        }
    }

    function testarAlertasVisuais() {
        const prefs = lerPreferenciasPiscarTela();

        if (!prefs.piscarTelaAtual && !prefs.piscarTelaAdicional) {
            setAviso('Ative "Piscar tela" no monitor atual ou adicional para testar.');
            return;
        }

        if (prefs.piscarTelaAtual) {
            setTestePiscandoAtual(true);
            window.setTimeout(() => setTestePiscandoAtual(false), 1800);
        }

        if (prefs.piscarTelaAdicional) {
            notificarMonitorAdicional('Campainha', '98%');
        }

        const destinos = [
            prefs.piscarTelaAtual ? 'monitor atual' : null,
            prefs.piscarTelaAdicional ? 'monitor adicional' : null
        ]
            .filter(Boolean)
            .join(' e ');

        setAviso(`Sinal visual disparado no ${destinos}.`);
    }

    // Alterar confiança mínima real

    function alterarConfianca() {

        if (
            confiancaMinima === null ||
            salvandoConfianca ||
            !onAlterarConfianca
        ) return;

        const indice =
            confiancas.indexOf(confiancaMinima);

        const proximoValor =
            confiancas[
                (indice + 1) % confiancas.length
            ];

        onAlterarConfianca(proximoValor);
    }

    return (
        <div className="flex min-h-screen w-full bg-[#0F0D18] font-sans text-[#F3F1F8]">

            {testePiscandoAtual && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-50 animate-pulse border-8 border-[#EF232C] bg-[#EF232C]/25"
                />
            )}
            {/* CONTEÚDO PRINCIPAL */}

            <div className="flex min-w-0 flex-1 flex-col">

                {/* CABEÇALHO */}

                <header className="flex min-h-[94px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-5 lg:px-10">

                    <div>

                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            Configurações
                        </h1>

                        <p className="mt-1 text-xs text-[#B4AEC9]">
                            Personalize como o EchoSense detecta e avisa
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

                                    {currentEnvironment?.trim() ||
                                        'Não selecionado'}

                                </div>

                            </div>

                            <ChevronDown size={14} />

                        </div>

                        {/* NOTIFICAÇÕES */}

                        <button
                            type="button"
                            aria-label="Notificações"

                            onClick={() =>
                                onNavigate?.('alertas')
                            }

                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={17} />

                        </button>

                        {/* BOTÃO PARA ABRIR PERFIL */}

                        <button
                            type="button"
                            aria-label="Abrir meu perfil"

                            onClick={() =>
                                onNavigate?.('perfil')
                            }

                            className="flex items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-[#25203E] cursor-pointer"
                        >

                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                <UserRound size={16} />

                            </span>

                            <span className="max-w-24 truncate text-xs text-[#F3F1F8]">

                                {(userName.trim() ||
                                    'Usuário').split(' ')[0]}

                            </span>

                            <ChevronDown
                                size={13}
                                className="text-[#B4AEC9]"
                            />

                        </button>

                    </div>

                </header>

                {/* PAINÉIS */}

                <main className="flex flex-1 flex-col px-6 pb-8 pt-6 lg:px-8">

                    <div className="grid flex-1 grid-cols-1 gap-6 xl:grid-cols-2">

                        {/* CONFIGURAÇÕES GERAIS */}

                        <section className="min-h-[610px] rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                            <h2 className="mb-5 text-base font-bold text-white">
                                Geral
                            </h2>

                            <button
                                type="button"
                                onClick={onConfigurarAmbiente}
                                className="flex w-full items-center justify-between border-b border-[#25213D] py-5 text-left text-sm text-white cursor-pointer"
                            >
                                <span>Configurar ambiente e sons</span>
                                <ChevronRight size={17} />
                            </button>

                            <div className="border-b border-[#25213D] py-5 text-sm">
                                <span>Sensibilidade de detecção</span>
                                <p className="mt-2 text-xs text-[#B4AEC9]">
                                    Ajuste a confiança mínima para controlar o registro dos sons.
                                </p>
                            </div>
                            {/* CONFIANÇA MÍNIMA REAL */}

                            <button
                                type="button"

                                disabled={
                                    salvandoConfianca ||
                                    confiancaMinima === null ||
                                    !onAlterarConfianca
                                }

                                onClick={alterarConfianca}

                                className="flex w-full items-center justify-between border-b border-[#25213D] py-5 text-left text-sm text-white transition-colors hover:text-[#B79CFF] cursor-pointer disabled:opacity-50"
                            >

                                <span className="font-medium">
                                    Confiança mínima
                                </span>

                                <span className="flex items-center gap-3 text-xs text-[#B4AEC9]">

                                    {salvandoConfianca
                                        ? 'Salvando...'

                                        : confiancaMinima === null

                                            ? erroConfianca
                                                ? 'Indisponível'
                                                : 'Carregando...'

                                            : `${confiancaMinima}%`
                                    }

                                    <ChevronRight size={17} />

                                </span>

                            </button>

                            {/* ERRO DE CONFIGURAÇÃO */}

                            {erroConfianca && (

                                <p
                                    role="alert"
                                    className="mt-2 text-xs text-red-400"
                                >

                                    {erroConfianca}

                                </p>

                            )}

                            {/* OUTROS */}

                            <h3 className="mb-5 mt-7 text-base font-bold text-white">
                                Outros
                            </h3>

                            <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                    <Cloud size={19} />

                                </div>

                                {/* SINCRONIZAÇÃO OFFLINE */}

                                <button
                                    type="button"

                                    onClick={() =>
                                        onNavigate?.(
                                            'sincronizacao-offline'
                                        )
                                    }

                                    className="min-w-0 flex-1 text-left cursor-pointer"
                                >

                                    <p className="text-sm font-medium text-white transition-colors hover:text-[#B79CFF]">
                                        Sincronização automática
                                    </p>

                                    <p className="mt-0.5 text-[11px] text-[#B4AEC9]">
                                        Enviar eventos ao restaurar a conexão
                                    </p>

                                </button>

                                <Interruptor

                                    ligado={sincronizacao}

                                    aoAlterar={() =>
                                        setSincronizacao(
                                            !sincronizacao
                                        )
                                    }

                                    rotulo="Sincronização automática"

                                />

                            </div>

                        </section>

                        {/* ALERTAS E DISPOSITIVOS */}

                        <section className="flex min-h-[610px] flex-col rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                            <h2 className="mb-5 text-base font-bold text-white">
                                Alertas e Dispositivos Sincronizados
                            </h2>

                            <div className="space-y-6">

                                {dispositivos.map(({
                                    id,
                                    titulo,
                                    etiqueta,
                                    descricao,
                                    Icone
                                }) => (

                                    <div
                                        key={id}
                                        className="flex items-center gap-3"
                                    >

                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                            <Icone size={18} />

                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <div className="flex flex-wrap items-center gap-2">

                                                <span className="text-sm font-medium">

                                                    {titulo}

                                                </span>

                                                <span className="rounded-md border border-[#352C57] bg-[#241E3B] px-1.5 py-0.5 text-[10px] font-medium text-[#C4B2FF]">

                                                    {etiqueta}

                                                </span>

                                            </div>

                                            <p className="mt-0.5 text-[11px] text-[#B4AEC9]">

                                                {descricao}

                                            </p>

                                        </div>

                                        <Interruptor

                                            ligado={alertas[id]}

                                            aoAlterar={() =>
                                                alterarAlerta(id)
                                            }

                                            rotulo={
                                                id === 'piscarTelaExtra'
                                                    ? 'Ativar Piscar tela no monitor adicional'
                                                    : id === 'piscarTela'
                                                        ? 'Ativar Piscar tela no monitor atual'
                                                        : `Ativar ${titulo}`
                                            }

                                        />

                                    </div>

                                ))}

                            </div>

                            {/* TESTAR ALERTAS */}

                            <div className="mt-auto pt-8">

                                <button
                                    type="button"

                                    onClick={testarAlertasVisuais}

                                    className="w-full rounded-xl border border-[#2C2747] bg-[#1C1830] px-4 py-3 text-xs font-semibold text-white transition-colors hover:border-[#7A5AF8] hover:bg-[#25203E] cursor-pointer"
                                >

                                    Testar alertas

                                </button>

                                {aviso && (

                                    <p
                                        role="status"
                                        className="mt-2 text-center text-xs text-[#C4B2FF]"
                                    >

                                        {aviso}

                                    </p>

                                )}

                            </div>

                        </section>

                    </div>

                </main>

            </div>

            {/* BARRA LATERAL */}

            <SidebarDesktop

                activeTab="configuracoes"

                userName={userName}

                userEmail={userEmail}

                onNavigate={onNavigate}

                onLogout={onLogout}

            />

        </div>
    );
}