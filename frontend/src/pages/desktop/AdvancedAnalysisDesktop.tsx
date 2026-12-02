import { useState } from 'react';

import { SidebarDesktop } from '../../components/SidebarDesktop';

import type { EventoSonoroResponse } from '../../services/eventosSonoros';

import {
    Bell,
    Calendar,
    Download,
    Home as HomeIcon,
    Menu,
    ChevronRight
} from 'lucide-react';

interface AdvancedAnalysisProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    eventos?: EventoSonoroResponse[];
    onNavigate?: (tab: string) => void;
    onNavigateToHome: () => void;
    onNavigateToHistory: () => void;
    onNavigateToDetect: () => void;
    onLogout: () => void;
}

export function AdvancedAnalysisDesktop({
    userName,
    userEmail,
    currentEnvironment = '',
    eventos = [],
    onNavigate,
    onNavigateToHome,
    onNavigateToHistory,
    onNavigateToDetect,
    onLogout
}: AdvancedAnalysisProps) {

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);

    const [periodo, setPeriodo] = useState(30);

    const agora = new Date();

    const inicio = new Date(
        agora.getFullYear(),
        agora.getMonth(),
        agora.getDate() - periodo + 1
    );

    const registros = eventos.filter(evento => {

        const data = new Date(evento.dataHora);

        return (
            data >= inicio &&
            data <= agora &&
            evento.ambiente.nomeAmbiente === currentEnvironment
        );
    });

    const total = registros.length;

    const media = total
        ? Math.round(
            registros.reduce(
                (soma, evento) => soma + evento.confianca,
                0
            ) / total
        )
        : null;

    const porSom = new Map<string, number>();

    const porHora = Array.from(
        { length: 24 },
        () => 0
    );

    const dias = Array.from(
        { length: periodo },
        (_, i) => {

            const data = new Date(inicio);

            data.setDate(data.getDate() + i);

            return {
                data,
                quantidade: 0
            };
        }
    );

    registros.forEach(evento => {

        const nome = evento.tipoSom.nomeSom;

        porSom.set(
            nome,
            (porSom.get(nome) || 0) + 1
        );

        const data = new Date(evento.dataHora);

        porHora[data.getHours()]++;

        const dia = dias.find(item =>
            item.data.toDateString() === data.toDateString()
        );

        if (dia) dia.quantidade++;
    });

    const categorias = [...porSom.entries()]
        .sort((a, b) => b[1] - a[1]);

    const maxDia = Math.max(
        1,
        ...dias.map(dia => dia.quantidade)
    );

    const maxHora = Math.max(1, ...porHora);

    const horaPico = porHora.indexOf(
        Math.max(...porHora)
    );

    const diaMaisAtivo = [...dias]
        .sort((a, b) => b.quantidade - a.quantidade)[0];

    function exportarCSV() {

        const escapar = (valor: string | number) => {

            let texto = String(valor);

            if (/^[=+\-@\t\r]/.test(texto)) {
                texto = "'" + texto;
            }

            return `"${texto.replace(/"/g, '""')}"`;
        };

        const linhas = [
            ['Som', 'Data e hora', 'Confiança (%)', 'Ambiente'],

            ...registros.map(evento => [
                evento.tipoSom.nomeSom,
                new Date(evento.dataHora).toLocaleString('pt-BR'),
                evento.confianca,
                evento.ambiente.nomeAmbiente
            ])
        ];

        const csv = linhas
            .map(linha => linha.map(escapar).join(';'))
            .join('\r\n');

        const arquivo = new Blob(
            ['\uFEFF', csv],
            { type: 'text/csv;charset=utf-8;' }
        );

        const url = URL.createObjectURL(arquivo);

        const link = document.createElement('a');

        link.href = url;
        link.download = 'relatorio-echosense.csv';

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <div className="flex h-screen bg-[#070614] text-white overflow-hidden font-sans relative">

            {isSidebarOpen && (
                <div className="absolute inset-y-0 left-0 z-50 flex shadow-2xl">

                    <SidebarDesktop
                        activeTab="inicio"
                        userName={userName}
                        userEmail={userEmail}
                        onNavigate={tab => {
                            setIsSidebarOpen(false);
                            onNavigate?.(tab);
                        }}
                        onNavigateToHome={onNavigateToHome}
                        onNavigateToHistory={onNavigateToHistory}
                        onNavigateToDetect={onNavigateToDetect}
                        onLogout={onLogout}
                    />

                    <div
                        className="fixed inset-0 bg-black/50 z-[-1]"
                        onClick={() => setIsSidebarOpen(false)}
                    />

                </div>
            )}

            <main className="flex-1 p-8 overflow-y-auto">

                <header className="flex flex-wrap justify-between items-center gap-4 mb-6">

                    <div className="flex items-center gap-4">

                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            aria-label="Abrir menu"
                            className="bg-[#111029] p-3 rounded-2xl text-purple-300 cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>

                        <div>
                            <h1 className="text-2xl font-bold">
                                Análise avançada
                            </h1>

                            <p className="text-xs text-purple-300/70">
                                Estatísticas dos eventos registrados
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-4">

                        <div className="bg-[#111029] px-4 py-3 rounded-2xl flex items-center gap-3 text-xs">

                            <HomeIcon size={16} />

                            <span>
                                {currentEnvironment || 'Não selecionado'}
                            </span>

                        </div>

                        <button
                            aria-label="Alertas"
                            onClick={() => onNavigate?.('alertas')}
                            className="bg-[#111029] p-3 rounded-2xl cursor-pointer"
                        >
                            <Bell size={18} />
                        </button>

                    </div>

                </header>

                <div className="flex flex-wrap justify-between items-center gap-4 border-b border-white/10 mb-8 pb-4">

                    <div className="flex items-center gap-6 text-sm">

                        <button
                            onClick={onNavigateToHome}
                            className="text-purple-300 cursor-pointer"
                        >
                            Painel geral
                        </button>

                        <span className="font-semibold text-purple-400">
                            Análise avançada
                        </span>

                    </div>

                    <div className="flex items-center gap-3">

                        <Calendar size={16} />

                        <select
                            aria-label="Período da análise"
                            value={periodo}
                            onChange={e => setPeriodo(Number(e.target.value))}
                            className="bg-[#111029] rounded-xl px-3 py-2 text-xs"
                        >
                            <option value={7}>Últimos 7 dias</option>
                            <option value={30}>Últimos 30 dias</option>
                            <option value={90}>Últimos 90 dias</option>
                        </select>

                        <button
                            onClick={exportarCSV}
                            disabled={!total}
                            className="flex items-center gap-2 bg-[#111029] px-4 py-2 rounded-xl text-xs cursor-pointer disabled:opacity-40"
                        >
                            <Download size={14} />
                            Exportar CSV
                        </button>

                    </div>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                    <section className="lg:col-span-2 bg-[#111029] p-6 rounded-3xl border border-white/5">

                        <h2 className="font-bold">
                            Detecções por dia
                        </h2>

                        <p className="text-xs text-purple-300/60 mt-2">
                            Quantidade de eventos registrados no ambiente
                        </p>

                        <div className="h-48 flex items-end gap-1 mt-6 border-b border-white/10">

                            {dias.map(dia => (

                                <div
                                    key={dia.data.toISOString()}
                                    title={`${dia.data.toLocaleDateString('pt-BR')}: ${dia.quantidade} eventos`}
                                    className="flex-1 bg-purple-500 rounded-t-sm"
                                    style={{
                                        height: `${dia.quantidade / maxDia * 100}%`
                                    }}
                                />

                            ))}

                        </div>

                        <div className="flex justify-between text-xs text-purple-300/60 mt-2">
                            <span>{inicio.toLocaleDateString('pt-BR')}</span>
                            <span>{agora.toLocaleDateString('pt-BR')}</span>
                        </div>

                        {!total && (
                            <p className="text-sm text-purple-300 mt-4">
                                Nenhum evento neste período.
                            </p>
                        )}

                    </section>

                    <section className="bg-[#111029] p-6 rounded-3xl border border-white/5">

                        <h2 className="font-bold">
                            Frequência por horário
                        </h2>

                        <div className="flex items-end h-48 gap-1 mt-6">

                            {porHora.map((quantidade, hora) => (

                                <div
                                    key={hora}
                                    title={`${hora}h: ${quantidade} eventos`}
                                    className="flex-1 rounded-t bg-purple-400"
                                    style={{
                                        height: `${quantidade / maxHora * 100}%`
                                    }}
                                />

                            ))}

                        </div>

                        <div className="flex justify-between text-xs text-purple-300/60 mt-2">
                            <span>00h</span>
                            <span>06h</span>
                            <span>12h</span>
                            <span>18h</span>
                            <span>23h</span>
                        </div>

                    </section>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    <section className="lg:col-span-2 bg-[#111029] p-6 rounded-3xl border border-white/5">

                        <h2 className="font-bold mb-6">
                            Distribuição por categoria
                        </h2>

                        {categorias.length === 0 ? (

                            <p className="text-sm text-purple-300">
                                Nenhum som registrado no período.
                            </p>

                        ) : (

                            <div className="space-y-4">

                                {categorias.map(([nome, quantidade]) => {

                                    const percentual =
                                        quantidade / total * 100;

                                    return (
                                        <div key={nome}>

                                            <div className="flex justify-between text-sm mb-2">
                                                <span>{nome}</span>

                                                <span>
                                                    {quantidade} ({Math.round(percentual)}%)
                                                </span>
                                            </div>

                                            <div className="h-2 rounded-full bg-white/10">

                                                <div
                                                    className="h-2 bg-purple-500 rounded-full"
                                                    style={{ width: `${percentual}%` }}
                                                />

                                            </div>

                                        </div>
                                    );
                                })}

                            </div>

                        )}

                    </section>

                    <section className="bg-[#111029] p-6 rounded-3xl border border-white/5">

                        <h2 className="font-bold mb-6">
                            Resumo das ocorrências
                        </h2>

                        {[
                            ['Total de eventos', total],
                            ['Confiança média', media === null ? '—' : `${media}%`],
                            ['Horário mais ativo', total ? `${horaPico}h` : '—'],
                            ['Dia mais ativo', total ? diaMaisAtivo.data.toLocaleDateString('pt-BR') : '—'],
                            ['Som mais frequente', categorias[0]?.[0] || '—']
                        ].map(([rotulo, valor]) => (

                            <div
                                key={rotulo}
                                className="flex justify-between gap-3 py-4 border-b border-white/5 text-xs"
                            >

                                <span className="text-purple-300/70">
                                    {rotulo}
                                </span>

                                <strong className="text-right">
                                    {valor}
                                </strong>

                            </div>

                        ))}

                        <button
                            onClick={onNavigateToHistory}
                            className="mt-6 w-full flex justify-between items-center bg-purple-600/10 border border-purple-500/20 px-4 py-3 rounded-xl text-xs cursor-pointer"
                        >
                            Visualizar histórico
                            <ChevronRight size={16} />
                        </button>

                    </section>

                </div>

            </main>

        </div>
    );
}