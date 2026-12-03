
import { useState } from 'react';

import {
    Bell,
    ChevronDown,
    CheckCircle2,
    CloudOff,
    CloudUpload,
    House,
    UserRound,
    WifiOff,
    Clock3,
    AlertTriangle,
    RefreshCw
} from 'lucide-react';

import { SidebarDesktop } from '../../components/SidebarDesktop';

interface SincronizacaoOfflineDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

// Dados ilustrativos para reproduzir a interface do Figma.
// A integração com os eventos reais será feita posteriormente.

const eventosPendentes = [
    {
        id: 1,
        nome: 'Alarme de incêndio',
        horario: 'Hoje, 10:45',
        confianca: '95%',
        Icone: AlertTriangle
    },
    {
        id: 2,
        nome: 'Campainha',
        horario: 'Hoje, 09:32',
        confianca: '91%',
        Icone: Bell
    },
    {
        id: 3,
        nome: 'Choro de bebê',
        horario: 'Ontem, 18:20',
        confianca: '89%',
        Icone: Bell
    }
];

export function OfflineSyncDesktop({
    userName,
    userEmail,
    currentEnvironment,
    onNavigate,
    onLogout
}: SincronizacaoOfflineDesktopProps) {
    const [sincronizado, setSincronizado] = useState(false);

    const dataHoraAtual = new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).replace(',', '');

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">

            {/* CONTEÚDO PRINCIPAL */}

            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">

                {/* CABEÇALHO */}

                <header
                    className="flex min-h-[94px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-5 lg:px-10">

                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            {sincronizado ? 'Sincronização' : 'Sincronização offline'}
                        </h1>

                        <p className="mt-1 text-xs text-[#B4AEC9]">
                            {sincronizado
                                ? 'Seus eventos estão seguros na nuvem'
                                : 'Gerencie seus eventos armazenados localmente'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* AMBIENTE ATUAL */}

                        <div
                            className="flex items-center gap-2 rounded-xl border border-[#352C57] bg-[#241E3B] px-3 py-2 text-[#C4B2FF]">

                            <House size={16}/>

                            <div className="text-[10px] leading-tight">
                                <div className="text-[#B4A7DC]">
                                    Ambiente atual
                                </div>

                                <div className="font-semibold text-white">
                                    {currentEnvironment?.trim() || 'Casa'}
                                </div>
                            </div>

                            <ChevronDown size={14}/>
                        </div>

                        {/* NOTIFICAÇÕES */}

                        <button
                            type="button"
                            aria-label="Notificações"
                            onClick={() => onNavigate?.('alertas')}
                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={17}/>

                            <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#E95767]"/>
                        </button>

                        {/* ACESSO AO PERFIL */}

                        <button
                            type="button"
                            onClick={() => onNavigate?.('perfil')}
                            className="flex items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <span
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                <UserRound size={16}/>
                            </span>

                            <span className="max-w-24 truncate text-xs text-[#F3F1F8]">
                                {(userName.trim() || 'Usuário').split(' ')[0]}
                            </span>

                            <ChevronDown
                                size={13}
                                className="text-[#B4AEC9]"
                            />
                        </button>
                    </div>
                </header>

                {/* CONTEÚDO DA PÁGINA */}

                <main className="flex flex-1 flex-col p-6 lg:p-8">

                    {sincronizado ? (
                        /* ESTADO DE SINCRONIZAÇÃO CONCLUÍDA */
                        <div className="flex flex-1 items-center justify-center">
                            <section
                                className="flex w-full max-w-[460px] flex-col rounded-3xl border border-[#25213D] bg-[#161324] p-7 shadow-2xl">
                                <div
                                    className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                                    <CheckCircle2 size={32} strokeWidth={1.8}/>
                                </div>

                                <div className="mt-5 text-center">
                                    <h2 className="text-xl font-bold text-white">
                                        Sincronização concluída!
                                    </h2>

                                    <p className="mt-1.5 text-xs text-[#B4AEC9]">
                                        Todos os eventos foram enviados com sucesso.
                                    </p>
                                </div>

                                <div
                                    className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#25213D] bg-[#1C1830] px-5 py-4">
                                    <div>
                                        <span className="block text-[11px] text-[#B4AEC9]">
                                            Enviados
                                        </span>

                                        <strong className="mt-0.5 block text-sm font-bold text-white">
                                            {eventosPendentes.length}{' '}
                                            {eventosPendentes.length === 1 ? 'evento' : 'eventos'}
                                        </strong>
                                    </div>

                                    <div className="text-right">
                                        <span className="block text-[11px] text-[#B4AEC9]">
                                            Data e hora
                                        </span>

                                        <strong className="mt-0.5 block text-sm font-bold text-white">
                                            {dataHoraAtual}
                                        </strong>
                                    </div>
                                </div>

                                <div className="mt-24">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSincronizado(false);
                                            onNavigate?.('inicio');
                                        }}
                                        className="w-full rounded-xl bg-[#6C47FF] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#5836E0] cursor-pointer"
                                    >
                                        OK
                                    </button>

                                    <p className="mt-3 text-center text-[11px] text-[#8C8499]">
                                        Última sincronização concluída agora.
                                    </p>
                                </div>
                            </section>
                        </div>
                    ) : (
                        /* ESTADO NORMAL (OFFLINE / EVENTOS PENDENTES) */
                        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">

                            {/* AVISO DE DESCONEXÃO */}

                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-7">

                                <div className="flex flex-wrap items-start justify-between gap-4">

                                    <div className="flex items-start gap-4">

                                        <div
                                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                            <CloudOff size={27}/>
                                        </div>

                                        <div>
                                            <h2 className="text-lg font-bold text-white">
                                                Você está offline
                                            </h2>

                                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#B4AEC9]">
                                                Sua conexão com a internet está indisponível.
                                                Os eventos detectados podem ser armazenados
                                                localmente e sincronizados quando a conexão
                                                for restabelecida.
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className="inline-flex items-center gap-2 rounded-full border border-[#542431] bg-[#331820] px-3 py-2 text-xs font-semibold text-[#FF7A88]">
                                        <WifiOff size={14}/>
                                        Sem conexão
                                    </span>
                                </div>
                            </section>

                            {/* RESUMO DA SINCRONIZAÇÃO */}

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                                {/* EVENTOS PENDENTES */}

                                <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                                    <div className="mb-5 flex items-center justify-between">

                                        <h2 className="text-base font-bold text-white">
                                            Eventos pendentes
                                        </h2>

                                        <div
                                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                            <CloudUpload size={21}/>
                                        </div>
                                    </div>

                                    <p className="text-3xl font-bold text-[#B79CFF]">
                                        03
                                    </p>

                                    <p className="mt-2 text-xs text-[#B4AEC9]">
                                        Eventos aguardando sincronização
                                    </p>
                                </section>

                                {/* STATUS */}

                                <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                                    <div className="mb-5 flex items-center justify-between">

                                        <h2 className="text-base font-bold text-white">
                                            Status da sincronização
                                        </h2>

                                        <div
                                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                            <Clock3 size={21}/>
                                        </div>
                                    </div>

                                    <p className="text-lg font-semibold text-[#B79CFF]">
                                        Aguardando conexão
                                    </p>

                                    <p className="mt-2 text-xs text-[#B4AEC9]">
                                        Os eventos serão enviados quando
                                        a integração estiver disponível.
                                    </p>
                                </section>
                            </div>

                            {/* LISTA DE EVENTOS */}

                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                                    <div>
                                        <h2 className="text-base font-bold text-white">
                                            Eventos aguardando sincronização
                                        </h2>

                                        <p className="mt-1 text-xs text-[#B4AEC9]">
                                            Histórico de sons detectados sem conexão
                                        </p>
                                    </div>

                                    <span
                                        className="rounded-lg border border-[#352C57] bg-[#241E3B] px-3 py-1.5 text-xs font-medium text-[#C4B2FF]">
                                        3 pendentes
                                    </span>
                                </div>

                                <div className="flex flex-col">

                                    {eventosPendentes.map((evento) => {

                                        const Icone = evento.Icone;

                                        return (
                                            <div
                                                key={evento.id}
                                                className="flex flex-wrap items-center gap-4 border-b border-[#25213D] py-4 last:border-b-0"
                                            >
                                                <div
                                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                                    <Icone size={20}/>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="text-sm font-semibold text-white">
                                                        {evento.nome}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-[#B4AEC9]">
                                                        {evento.horario}
                                                    </p>
                                                </div>

                                                <span className="text-xs font-semibold text-[#C4B2FF]">
                                                    {evento.confianca}
                                                </span>

                                                <span
                                                    className="rounded-full border border-[#4B351A] bg-[#2E2214] px-3 py-1.5 text-[11px] font-medium text-[#F5A64A]">
                                                    Pendente
                                                </span>
                                            </div>
                                        );
                                    })}

                                </div>
                            </section>

                            {/* AÇÃO DE SINCRONIZAÇÃO */}

                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">

                                <div className="flex flex-wrap items-center justify-between gap-5">

                                    <div className="flex items-start gap-3">

                                        <div
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                            <RefreshCw size={21}/>
                                        </div>

                                        <div>
                                            <h2 className="text-sm font-bold text-white">
                                                Sincronizar eventos
                                            </h2>

                                            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#B4AEC9]">
                                                Envie os registros pendentes quando
                                                houver uma conexão disponível.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSincronizado(true)}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-[#6C47FF] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#5836E0] cursor-pointer"
                                    >
                                        <RefreshCw size={16}/>
                                        Sincronizar agora
                                    </button>
                                </div>
                            </section>

                        </div>
                    )}
                </main>
            </div>

            {/* BARRA LATERAL REUTILIZADA */}

            <SidebarDesktop
                activeTab={sincronizado ? 'inicio' : 'configuracoes'}
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />
        </div>
    );
}
