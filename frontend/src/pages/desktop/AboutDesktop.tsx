import {
    Bell,
    ChevronDown,
    House,
    UserRound,
    ShieldCheck,
    Sparkles,
    Accessibility,
    Cpu,
    AudioWaveform,
    Globe
} from 'lucide-react';
import { SidebarDesktop } from '../../components/SidebarDesktop';

interface AboutDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    alertCount?: number;
    onNavigate?: (pagina: string) => void;
    onNavigateToHome?: () => void;
    onNavigateToHistory?: () => void;
    onNavigateToDetect?: () => void;
    onNavigateToAlerts?: () => void;
    onLogout?: () => void;
}

export function AboutDesktop({
                                 userName,
                                 userEmail,
                                 currentEnvironment = 'Casa',
                                 alertCount,
                                 onNavigate,
                                 onNavigateToHome,
                                 onNavigateToHistory,
                                 onNavigateToDetect,
                                 onNavigateToAlerts,
                                 onLogout
                             }: AboutDesktopProps) {
    const resolvedEnvironment = currentEnvironment.trim() || 'Casa';
    const firstName = (userName.trim() || 'Usuário').split(' ')[0];

    const pillars = [
        {
            title: 'Mais segurança',
            description: 'Alertas imediatos para sons críticos do dia a dia.',
            icon: ShieldCheck
        },
        {
            title: 'Mais autonomia',
            description: 'Independência para acompanhar o ambiente em tempo real.',
            icon: Sparkles
        },
        {
            title: 'Mais inclusão',
            description: 'Experiência visual e acessível pensada para todas as pessoas.',
            icon: Accessibility
        }
    ];

    const technologies = [
        {
            name: 'React',
            description: 'Interface web reativa e modular',
            icon: Cpu
        },
        {
            name: 'YAMNet (TensorFlow)',
            description: 'Classificação inteligente de eventos sonoros',
            icon: AudioWaveform
        },
        {
            name: 'PWA',
            description: 'Acesso rápido e suporte a recursos offline',
            icon: Globe
        }
    ];

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">
            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
                {/* CABEÇALHO */}
                <header className="flex min-h-[100px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-5 lg:px-10">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-white">
                            Sobre o EchoSense
                        </h1>
                        <p className="mt-1 text-sm text-[#B4AEC9]">
                            Tecnologia para mais segurança, autonomia e inclusão
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* AMBIENTE ATUAL */}
                        <div className="flex items-center gap-2 rounded-xl border border-[#352C57] bg-[#241E3B] px-3.5 py-2 text-[#C4B2FF]">
                            <House size={17} />
                            <div className="text-xs leading-tight">
                                <div className="text-[11px] text-[#B4A7DC]">
                                    Ambiente atual
                                </div>
                                <div className="font-semibold text-white">
                                    {resolvedEnvironment}
                                </div>
                            </div>
                            <ChevronDown size={15} />
                        </div>

                        {/* NOTIFICAÇÕES */}
                        <button
                            type="button"
                            aria-label="Notificações"
                            onClick={() => onNavigate?.('alertas')}
                            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={18} />
                            <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#E95767]" />
                        </button>

                        {/* PERFIL */}
                        <button
                            type="button"
                            onClick={() => onNavigate?.('perfil')}
                            className="flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                <UserRound size={17} />
                            </span>
                            <span className="max-w-28 truncate text-sm text-[#F3F1F8]">
                                {firstName}
                            </span>
                            <ChevronDown size={14} className="text-[#B4AEC9]" />
                        </button>
                    </div>
                </header>

                {/* CONTEÚDO */}
                <main className="flex-1 p-6 lg:p-8">
                    <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* CARD ESQUERDO: IDENTIDADE E PROPOSTA */}
                        <section className="flex flex-col justify-between rounded-2xl border border-[#25213D] bg-[#161324] p-7 lg:col-span-7">
                            <div>
                                <div className="flex items-center gap-4">
                                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                        <AudioWaveform size={46} strokeWidth={1.8} />
                                    </div>

                                    <div>
                                        <h2 className="text-3xl font-bold text-white">
                                            EchoSense
                                        </h2>
                                        <p className="mt-1 text-sm font-medium text-[#B4AEC9]">
                                            Versão 1.0.0
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-6 text-lg leading-relaxed text-[#E5E0F5]">
                                    O EchoSense transforma sons importantes em alertas visuais e
                                    luminosos, promovendo mais segurança, autonomia e inclusão.
                                </p>

                                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {pillars.map((pillar) => {
                                        const IconComponent = pillar.icon;
                                        return (
                                            <div
                                                key={pillar.title}
                                                className="rounded-2xl border border-[#2C2747] bg-[#1C1830] p-5"
                                            >
                                                <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                    <IconComponent size={20} />
                                                </div>
                                                <h3 className="text-base font-bold text-[#C4B2FF]">
                                                    {pillar.title}
                                                </h3>
                                                <p className="mt-2 text-sm leading-relaxed text-[#B4AEC9]">
                                                    {pillar.description}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>

                        {/* CARD DIREITO: TECNOLOGIAS UTILIZADAS */}
                        <section className="flex flex-col justify-between rounded-2xl border border-[#25213D] bg-[#161324] p-7 lg:col-span-5">
                            <div>
                                <h2 className="mb-5 text-lg font-bold text-white">
                                    Tecnologias utilizadas
                                </h2>

                                <div className="flex flex-col gap-3.5">
                                    {technologies.map((tech) => {
                                        const TechIcon = tech.icon;
                                        return (
                                            <div
                                                key={tech.name}
                                                className="flex items-center gap-4 rounded-2xl border border-[#2C2747] bg-[#1C1830] p-4"
                                            >
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                    <TechIcon size={22} />
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-bold text-white">
                                                        {tech.name}
                                                    </h3>
                                                    <p className="mt-0.5 text-sm text-[#B4AEC9]">
                                                        {tech.description}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <p className="mt-8 border-t border-[#25213D] pt-4 text-sm text-[#B4AEC9]">
                                Desenvolvido com acessibilidade como princípio.
                            </p>
                        </section>
                    </div>
                </main>
            </div>

            {/* BARRA LATERAL */}
            <SidebarDesktop
                activeTab="sobre"
                alertCount={alertCount}
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onNavigateToHome={onNavigateToHome}
                onNavigateToHistory={onNavigateToHistory}
                onNavigateToDetect={onNavigateToDetect}
                onNavigateToAlerts={onNavigateToAlerts}
                onLogout={onLogout}
            />
        </div>
    );
}