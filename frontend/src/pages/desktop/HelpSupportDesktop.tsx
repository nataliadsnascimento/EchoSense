import { useState } from 'react';
import {
    Bell,
    ChevronDown,
    ChevronRight,
    House,
    UserRound,
    Sparkles,
    HelpCircle,
    MessageSquare,
    MessageSquareHeart,
    Headphones,
    Send,
    CheckCircle2,
    X,
    Mail
} from 'lucide-react';
import { SidebarDesktop } from '../../components/SidebarDesktop';

interface HelpSupportDesktopProps {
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

type HelpSectionId = 'como-funciona' | 'faq' | 'fale-conosco' | 'feedback' | null;

export function HelpSupportDesktop({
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
                                   }: HelpSupportDesktopProps) {
    const resolvedEnvironment = currentEnvironment.trim() || 'Casa';
    const firstName = (userName.trim() || 'Usuário').split(' ')[0];

    const [openSection, setOpenSection] = useState<HelpSectionId>(null);
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackSent, setFeedbackSent] = useState(false);

    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState<
        { sender: 'support' | 'user'; text: string; time: string }[]
    >([
        {
            sender: 'support',
            text: `Olá, ${firstName}! Como nosso time de suporte pode te ajudar hoje?`,
            time: 'Agora'
        }
    ]);

    function toggleSection(id: Exclude<HelpSectionId, null>) {
        setOpenSection((prev) => (prev === id ? null : id));
        setFeedbackSent(false);
    }

    function handleSendFeedback(e: React.FormEvent) {
        e.preventDefault();
        if (!feedbackText.trim()) return;
        setFeedbackSent(true);
        setFeedbackText('');
    }

    function handleSendChatMessage(e: React.FormEvent) {
        e.preventDefault();
        const trimmed = chatInput.trim();
        if (!trimmed) return;

        const now = new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });

        setChatMessages((prev) => [
            ...prev,
            { sender: 'user', text: trimmed, time: now },
            {
                sender: 'support',
                text: 'Recebemos sua mensagem! Um atendente do EchoSense responderá em instantes (atendimento de segunda a sexta, das 08h às 18h).',
                time: now
            }
        ]);
        setChatInput('');
    }

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">
            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
                {/* CABEÇALHO */}
                <header className="flex min-h-[100px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-5 lg:px-10">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-white">
                            Ajuda e suporte
                        </h1>
                        <p className="mt-1 text-sm text-[#B4AEC9]">
                            Encontre respostas ou fale com nosso time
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
                        {/* CARD ESQUERDO: COMO PODEMOS AJUDAR? */}
                        <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-7 lg:col-span-7">
                            <h2 className="mb-5 text-2xl font-bold text-white">
                                Como podemos ajudar?
                            </h2>

                            <div className="divide-y divide-[#25213D]">
                                {/* 1. Como o EchoSense funciona? */}
                                <div className="py-2 first:pt-0">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('como-funciona')}
                                        className="flex w-full items-center justify-between gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                <Sparkles size={22} />
                                            </span>
                                            <span className="text-lg font-bold text-white">
                                                Como o EchoSense funciona?
                                            </span>
                                        </div>
                                        {openSection === 'como-funciona' ? (
                                            <ChevronDown size={20} className="text-[#B4AEC9]" />
                                        ) : (
                                            <ChevronRight size={20} className="text-[#B4AEC9]" />
                                        )}
                                    </button>

                                    {openSection === 'como-funciona' && (
                                        <div className="mx-2 mb-3 rounded-xl border border-[#2C2747] bg-[#1C1830] p-5 text-base leading-relaxed text-[#D4CEE6]">
                                            O EchoSense capta os sons do ambiente pelo microfone do
                                            dispositivo, classifica eventos importantes em tempo real
                                            com inteligência artificial (YAMNet) e dispara alertas
                                            visuais e luminosos imediatos na tela.
                                        </div>
                                    )}
                                </div>

                                {/* 2. Perguntas frequentes */}
                                <div className="py-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('faq')}
                                        className="flex w-full items-center justify-between gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                <HelpCircle size={22} />
                                            </span>
                                            <span className="text-lg font-bold text-white">
                                                Perguntas frequentes
                                            </span>
                                        </div>
                                        {openSection === 'faq' ? (
                                            <ChevronDown size={20} className="text-[#B4AEC9]" />
                                        ) : (
                                            <ChevronRight size={20} className="text-[#B4AEC9]" />
                                        )}
                                    </button>

                                    {openSection === 'faq' && (
                                        <div className="mx-2 mb-3 space-y-4 rounded-xl border border-[#2C2747] bg-[#1C1830] p-5 text-base">
                                            <div>
                                                <strong className="block text-white">
                                                    O áudio fica gravado nos servidores?
                                                </strong>
                                                <p className="mt-1 text-[#B4AEC9]">
                                                    Não. O processamento é focado na detecção do
                                                    evento sonoro e no registro do alerta no seu
                                                    histórico.
                                                </p>
                                            </div>
                                            <div>
                                                <strong className="block text-white">
                                                    Posso alternar entre ambientes como Casa e Trabalho?
                                                </strong>
                                                <p className="mt-1 text-[#B4AEC9]">
                                                    Sim, você pode trocar o ambiente ativo a qualquer
                                                    momento para organizar seus registros e alertas.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Fale conosco */}
                                <div className="py-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('fale-conosco')}
                                        className="flex w-full items-center justify-between gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                <MessageSquare size={22} />
                                            </span>
                                            <span className="text-lg font-bold text-white">
                                                Fale conosco
                                            </span>
                                        </div>
                                        {openSection === 'fale-conosco' ? (
                                            <ChevronDown size={20} className="text-[#B4AEC9]" />
                                        ) : (
                                            <ChevronRight size={20} className="text-[#B4AEC9]" />
                                        )}
                                    </button>

                                    {openSection === 'fale-conosco' && (
                                        <div className="mx-2 mb-3 flex flex-col gap-2.5 rounded-xl border border-[#2C2747] bg-[#1C1830] p-5 text-base text-[#D4CEE6]">
                                            <p>
                                                Precisa de suporte técnico ou ajuda com sua conta?
                                                Entre em contato pelo e-mail abaixo ou abra o chat
                                                ao lado:
                                            </p>
                                            <div className="mt-1 flex items-center gap-2 font-semibold text-[#C4B2FF]">
                                                <Mail size={18} />
                                                suporte@echosense.app
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 4. Enviar feedback */}
                                <div className="py-2 last:pb-0">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('feedback')}
                                        className="flex w-full items-center justify-between gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/20 text-[#C4B2FF]">
                                                <MessageSquareHeart size={22} />
                                            </span>
                                            <span className="text-lg font-bold text-white">
                                                Enviar feedback
                                            </span>
                                        </div>
                                        {openSection === 'feedback' ? (
                                            <ChevronDown size={20} className="text-[#B4AEC9]" />
                                        ) : (
                                            <ChevronRight size={20} className="text-[#B4AEC9]" />
                                        )}
                                    </button>

                                    {openSection === 'feedback' && (
                                        <form
                                            onSubmit={handleSendFeedback}
                                            className="mx-2 mb-2 rounded-xl border border-[#2C2747] bg-[#1C1830] p-5"
                                        >
                                            {feedbackSent ? (
                                                <div className="flex items-center gap-2 text-base font-semibold text-emerald-400">
                                                    <CheckCircle2 size={20} />
                                                    Feedback enviado com sucesso! Obrigado por
                                                    contribuir.
                                                </div>
                                            ) : (
                                                <>
                                                    <textarea
                                                        rows={3}
                                                        value={feedbackText}
                                                        onChange={(e) =>
                                                            setFeedbackText(e.target.value)
                                                        }
                                                        placeholder="Conte sua sugestão ou experiência com o EchoSense..."
                                                        className="w-full rounded-xl border border-[#352C57] bg-[#161324] p-3.5 text-base text-white placeholder-[#8E88A8] focus:border-[#6C47FF] focus:outline-none"
                                                    />
                                                    <div className="mt-3.5 flex justify-end">
                                                        <button
                                                            type="submit"
                                                            className="flex items-center gap-2 rounded-xl bg-[#6C47FF] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#5836E0] cursor-pointer"
                                                        >
                                                            <Send size={16} />
                                                            Enviar feedback
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </form>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* CARD DIREITO: AINDA PRECISA DE AJUDA? */}
                        <section className="flex flex-col justify-between rounded-2xl border border-[#352C57] bg-gradient-to-b from-[#231B42] to-[#191430] p-7 lg:col-span-5">
                            <div>
                                <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl border border-[#4B3B82] bg-[#6C47FF]/20 text-[#C4B2FF]">
                                    <Headphones size={26} />
                                </div>

                                <h2 className="text-2xl font-bold text-white">
                                    Ainda precisa de ajuda?
                                </h2>

                                <p className="mt-3.5 text-base leading-relaxed text-[#D4CEE6]">
                                    Nosso time está pronto para te ajudar. O atendimento funciona de
                                    segunda a sexta.
                                </p>

                                <div className="mt-7">
                                    <span className="block text-sm font-medium text-[#B4AEC9]">
                                        Horário de atendimento
                                    </span>
                                    <strong className="mt-1 block text-lg font-bold text-white">
                                        08h às 18h
                                    </strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsChatOpen(true)}
                                className="mt-12 w-full rounded-xl bg-[#6C47FF] px-5 py-4 text-base font-bold text-white shadow-lg shadow-[#6C47FF]/25 transition-colors hover:bg-[#5836E0] cursor-pointer"
                            >
                                Abrir chat
                            </button>
                        </section>
                    </div>
                </main>
            </div>

            {/* BARRA LATERAL */}
            <SidebarDesktop
                activeTab="ajuda"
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

            {/* MODAL DE CHAT DE SUPORTE AMPLIADO */}
            {isChatOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                    <div className="flex h-[620px] max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#2C2747] bg-[#161324] text-white shadow-2xl">
                        {/* CABEÇALHO DO CHAT */}
                        <div className="flex items-center justify-between border-b border-[#25213D] bg-[#1C1830] px-6 py-5">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6C47FF]/25 text-[#C4B2FF]">
                                    <Headphones size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">
                                        Suporte EchoSense
                                    </h3>
                                    <span className="text-sm font-medium text-emerald-400">
                                        Atendimento • 08h às 18h
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsChatOpen(false)}
                                aria-label="Fechar chat"
                                className="rounded-xl p-2 text-[#B4AEC9] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* ÁREA DE MENSAGENS */}
                        <div className="flex-1 space-y-4 overflow-y-auto p-6">
                            {chatMessages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex flex-col ${
                                        msg.sender === 'user' ? 'items-end' : 'items-start'
                                    }`}
                                >
                                    <div
                                        className={`max-w-[84%] rounded-2xl px-5 py-3.5 text-base leading-relaxed ${
                                            msg.sender === 'user'
                                                ? 'bg-[#6C47FF] text-white'
                                                : 'border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5]'
                                        }`}
                                    >
                                        {msg.text}
                                    </div>
                                    <span className="mt-1.5 text-xs text-[#8E88A8]">
                                        {msg.time}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* INPUT DE ENVIO */}
                        <form
                            onSubmit={handleSendChatMessage}
                            className="flex items-center gap-3 border-t border-[#25213D] bg-[#1C1830] p-4"
                        >
                            <input
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Digite sua dúvida..."
                                className="flex-1 rounded-xl border border-[#352C57] bg-[#161324] px-4 py-3 text-base text-white placeholder-[#8E88A8] focus:border-[#6C47FF] focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Enviar mensagem"
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF] text-white transition-colors hover:bg-[#5836E0] cursor-pointer"
                            >
                                <Send size={19} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}