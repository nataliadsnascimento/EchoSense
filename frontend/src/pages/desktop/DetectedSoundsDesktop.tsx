import { useMemo, useState } from 'react';
import {
    AlertTriangle,
    Baby,
    Bell,
    Check, // [ALTERADO]
    ChevronDown,
    ChevronRight,
    DoorClosed,
    Dog,
    House,
    Search,
    UserRound,
    Volume2
} from 'lucide-react';
import { SidebarDesktop } from '../../components/SidebarDesktop';

export interface DetectedSoundItem {
    id: string;
    name: string;
    timestamp: string;
    confidence: string;
    level: string;
    environment?: string;
}

interface DetectedSoundsDesktopProps {
    detections?: DetectedSoundItem[];
    userName?: string;
    userEmail?: string;
    environmentName?: string;
    availableEnvironments?: string[]; // [ALTERADO] Lista dinâmica de ambientes disponíveis
    onChangeEnvironment?: (environment: string) => void; // [ALTERADO] Callback para atualizar o ambiente no App.tsx
    onBack?: () => void;
    onSelectAlert?: (item: DetectedSoundItem) => void;
    onOpenFilter?: () => void;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

function getDetectionVisuals(soundName: string) {
    const normalized = soundName.toLowerCase();

    if (normalized.includes('campainha')) {
        return {
            Icone: Bell,
            iconBoxClass: 'bg-[#2E2214] text-[#F5A64A] border-[#4B351A]'
        };
    }

    if (normalized.includes('bebê') || normalized.includes('choro')) {
        return {
            Icone: Baby,
            iconBoxClass: 'bg-[#251E3D] text-[#9E82FF] border-[#3B2F63]'
        };
    }

    if (normalized.includes('alarme') || normalized.includes('incêndio')) {
        return {
            Icone: AlertTriangle,
            iconBoxClass: 'bg-[#331820] text-[#FF6B7B] border-[#542431]'
        };
    }

    if (normalized.includes('porta')) {
        return {
            Icone: DoorClosed,
            iconBoxClass: 'bg-[#241D38] text-[#A88BFA] border-[#392E59]'
        };
    }

    if (normalized.includes('cachorro') || normalized.includes('latido')) {
        return {
            Icone: Dog,
            iconBoxClass: 'bg-[#172E23] text-[#52C48A] border-[#254938]'
        };
    }

    return {
        Icone: Volume2,
        iconBoxClass: 'bg-[#241D38] text-[#A88BFA] border-[#392E59]'
    };
}

function getLevelBadgeClass(level: string) {
    switch (level.toLowerCase()) {
        case 'crítico':
        case 'critico':
            return 'bg-[#331820] text-[#FF7A88]';
        case 'alto':
            return 'bg-[#2E2214] text-[#F5A64A]';
        case 'médio':
        case 'medio':
            return 'bg-[#251E3D] text-[#A88BFA]';
        case 'baixo':
            return 'bg-[#172E23] text-[#52C48A]';
        default:
            return 'bg-[#251E3D] text-[#A88BFA]';
    }
}

export function DetectedSoundsDesktop({
                                          detections = [],
                                          userName = '',
                                          userEmail = '',
                                          environmentName = '',
                                          availableEnvironments = [], // [ALTERADO]
                                          onChangeEnvironment, // [ALTERADO]
                                          onSelectAlert,
                                          onOpenFilter,
                                          onNavigate,
                                          onLogout
                                      }: DetectedSoundsDesktopProps) {
    const items = detections;

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLevel, setSelectedLevel] = useState<string>('Todos');
    const [isEnvMenuOpen, setIsEnvMenuOpen] = useState(false); // [ALTERADO]
    const [localEnvironment, setLocalEnvironment] = useState(''); // [ALTERADO]

    const currentEnvironment = environmentName || localEnvironment; // [ALTERADO]

    const environmentOptions = useMemo(() => { // [ALTERADO]
        const list = [...availableEnvironments];
        if (currentEnvironment && !list.includes(currentEnvironment)) {
            list.unshift(currentEnvironment);
        }
        return list;
    }, [availableEnvironments, currentEnvironment]);

    const availableLevels = useMemo(() => {
        const dynamicLevels = Array.from(
            new Set(items.map((item) => item.level).filter(Boolean))
        );
        return ['Todos', ...dynamicLevels];
    }, [items]);

    const filteredDetections = useMemo(() => {
        return items.filter((item) => {
            const matchesSearch = item.name
                .toLowerCase()
                .includes(searchTerm.trim().toLowerCase());
            const matchesLevel =
                selectedLevel === 'Todos' ||
                item.level.toLowerCase() === selectedLevel.toLowerCase();

            return matchesSearch && matchesLevel;
        });
    }, [items, searchTerm, selectedLevel]);

    const averageConfidence = useMemo(() => {
        if (items.length === 0) return '0%';

        const parsed = items
            .map((item) => Number.parseFloat(item.confidence.replace('%', '')))
            .filter((value) => !Number.isNaN(value));

        if (parsed.length === 0) return '0%';

        const avg = Math.round(
            parsed.reduce((acc, curr) => acc + curr, 0) / parsed.length
        );
        return `${avg}%`;
    }, [items]);

    function handleFilterClick() {
        if (onOpenFilter) {
            onOpenFilter();
            return;
        }

        const nextIndex =
            (availableLevels.indexOf(selectedLevel) + 1) % availableLevels.length;
        setSelectedLevel(availableLevels[nextIndex]);
    }

    function handleSelectEnvironment(env: string) { // [ALTERADO]
        setLocalEnvironment(env);
        onChangeEnvironment?.(env);
        setIsEnvMenuOpen(false);
    }

    return (
        <div className="flex min-h-screen w-full items-stretch bg-[#0F0D18] font-sans text-[#F3F1F8]">
            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* CABEÇALHO */}
                <header className="flex min-h-[88px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-4 lg:px-10">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            Sons detectados
                        </h1>
                        <p className="mt-0.5 text-xs text-[#9A94B2]">
                            Em tempo real
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* AMBIENTE ATUAL DINÂMICO */}
                        <div className="relative"> {/* [ALTERADO] */}
                            <button
                                type="button"
                                onClick={() =>
                                    environmentOptions.length > 0 &&
                                    setIsEnvMenuOpen((prev) => !prev)
                                }
                                className={`flex items-center gap-2 rounded-xl bg-[#241E3B] px-3 py-2 text-left text-[#B79CFF] transition-colors ${
                                    environmentOptions.length > 0
                                        ? 'hover:bg-[#2D2649] cursor-pointer'
                                        : 'cursor-default'
                                }`}
                            >
                                <House size={16} />
                                <div className="text-[10px] leading-tight">
                                    <div className="text-[#A69BC7]">
                                        Ambiente atual
                                    </div>
                                    <div className="font-semibold text-white">
                                        {currentEnvironment || '-'}
                                    </div>
                                </div>
                                <ChevronDown size={14} />
                            </button>

                            {isEnvMenuOpen && environmentOptions.length > 0 && (
                                <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-[#2C2747] bg-[#1C1830] p-1.5 shadow-xl">
                                    {environmentOptions.map((env) => {
                                        const isSelected =
                                            env === currentEnvironment;
                                        return (
                                            <button
                                                key={env}
                                                type="button"
                                                onClick={() =>
                                                    handleSelectEnvironment(env)
                                                }
                                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-[#2B2247] font-semibold text-white'
                                                        : 'text-[#C8C2DC] hover:bg-[#25203E] hover:text-white'
                                                }`}
                                            >
                                                <span className="truncate">
                                                    {env}
                                                </span>
                                                {isSelected && (
                                                    <Check
                                                        size={13}
                                                        className="text-[#B79CFF]"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div> {/* [ALTERADO] */}

                        {/* NOTIFICAÇÕES */}
                        <button
                            type="button"
                            aria-label="Notificações"
                            onClick={() => onNavigate?.('alertas')}
                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#D5CFE8] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={17} />
                            <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#E95767]" />
                        </button>

                        {/* PERFIL */}
                        <button
                            type="button"
                            aria-label="Abrir meu perfil"
                            onClick={() => onNavigate?.('perfil')}
                            className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2B2247] text-[#B79CFF]">
                                <UserRound size={16} />
                            </span>
                            {userName && (
                                <span className="max-w-28 truncate text-xs font-medium text-[#E5E0F5]">
                                    {userName.trim().split(' ')[0]}
                                </span>
                            )}
                            <ChevronDown
                                size={13}
                                className="text-[#9A94B2]"
                            />
                        </button>
                    </div>
                </header>

                {/* ÁREA PRINCIPAL */}
                <main className="flex flex-1 flex-col gap-5 px-6 py-6 lg:px-8">
                    {/* CARDS DE MÉTRICAS */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="rounded-2xl border border-[#25213D] bg-[#161324] px-6 py-5">
                            <p className="text-xs font-medium text-[#9A94B2]">
                                Hoje
                            </p>
                            <p className="mt-2 text-2xl font-bold text-white">
                                {items.length}{' '}
                                {items.length === 1 ? 'som' : 'sons'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[#25213D] bg-[#161324] px-6 py-5">
                            <p className="text-xs font-medium text-[#9A94B2]">
                                Confiança média
                            </p>
                            <p className="mt-2 text-2xl font-bold text-white">
                                {averageConfidence}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[#25213D] bg-[#161324] px-6 py-5">
                            <p className="text-xs font-medium text-[#9A94B2]">
                                Ambiente
                            </p>
                            <p className="mt-2 text-2xl font-bold text-white">
                                {currentEnvironment || '-'} {/* [ALTERADO] */}
                            </p>
                        </div>
                    </div>

                    {/* CARD DE DETECÇÕES RECENTES */}
                    <section className="flex flex-1 flex-col rounded-2xl border border-[#25213D] bg-[#161324] p-6">
                        {/* TOPO DO CARD */}
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-bold text-white">
                                    Detecções recentes
                                </h2>
                                <p className="mt-0.5 text-xs text-[#9A94B2]">
                                    {items.length > 0
                                        ? 'Atualizado agora'
                                        : 'Aguardando detecções da IA'}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <div className="relative">
                                    <Search
                                        size={15}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B84A6]"
                                    />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                        placeholder="Buscar som"
                                        aria-label="Buscar som"
                                        className="h-9 w-52 rounded-xl border border-[#2C2747] bg-[#110E1C] pl-9 pr-3 text-xs text-white placeholder-[#8B84A6] outline-none transition focus:border-[#7A5AF8] focus:bg-[#151124] sm:w-60"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleFilterClick}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#2C2747] bg-[#1C1830] px-3.5 text-xs font-semibold text-white transition hover:bg-[#25203E] cursor-pointer"
                                >
                                    <span>Filtrar</span>
                                    {selectedLevel !== 'Todos' && (
                                        <span className="rounded-md bg-[#2B2247] px-1.5 py-0.5 text-[10px] text-[#B79CFF]">
                                            {selectedLevel}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* TABELA / LISTA */}
                        <div className="flex-1 overflow-x-auto rounded-xl border border-[#25213D]">
                            <table className="w-full min-w-[620px] border-collapse text-left">
                                <thead>
                                <tr className="border-b border-[#25213D] bg-[#1C1830] text-[10px] font-semibold uppercase tracking-wider text-[#9A94B2]">
                                    <th className="px-4 py-3">
                                        Som detectado
                                    </th>
                                    <th className="px-4 py-3">
                                        Data e hora
                                    </th>
                                    <th className="px-4 py-3">
                                        Confiança
                                    </th>
                                    <th className="px-4 py-3">Nível</th>
                                    <th
                                        className="w-10 px-3 py-3"
                                        aria-hidden="true"
                                    />
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-[#25213D] text-xs">
                                {filteredDetections.length > 0 ? (
                                    filteredDetections.map((item) => {
                                        const { Icone, iconBoxClass } =
                                            getDetectionVisuals(item.name);

                                        return (
                                            <tr
                                                key={item.id}
                                                onClick={() =>
                                                    onSelectAlert?.(item)
                                                }
                                                className="transition-colors hover:bg-[#1E1A33] cursor-pointer"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                            <span
                                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconBoxClass}`}
                                                            >
                                                                <Icone size={17} />
                                                            </span>
                                                        <span className="text-sm font-medium text-white">
                                                                {item.name}
                                                            </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-[#9A94B2]">
                                                    {item.timestamp}
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-white">
                                                    {item.confidence}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                        <span
                                                            className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${getLevelBadgeClass(item.level)}`}
                                                        >
                                                            {item.level}
                                                        </span>
                                                </td>
                                                <td className="px-3 py-3.5 text-right text-[#7F7899]">
                                                    <ChevronRight
                                                        size={16}
                                                        className="inline-block"
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-xs text-[#9A94B2]"
                                        >
                                            {items.length === 0
                                                ? 'Nenhum som detectado até o momento. Os sons identificados pela IA aparecerão aqui em tempo real.'
                                                : 'Nenhum som encontrado para o filtro atual.'}
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
            </div>

            {/* BARRA LATERAL */}
            <SidebarDesktop
                activeTab="detectar"
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />
        </div>
    );
}