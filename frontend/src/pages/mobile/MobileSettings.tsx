import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import type { useAlertasFisicosMobile } from '../../hooks/useAlertasFisicosMobile';
import {
    atualizarDadosUsuario,
    obterUsuario,
    type UsuarioAutenticado
} from '../../services/autenticacao';
import { BottomNav } from '../../components/BottomNav';
import {
    ChevronLeft,
    ChevronRight,
    User,
    MapPin,
    Sliders,
    SlidersHorizontal,
    Zap,
    LogOut,
    Pencil,
    LockKeyhole,
    X
} from 'lucide-react';

interface Props {
    alertasFisicos: ReturnType<typeof useAlertasFisicosMobile>;
    nome: string;
    email: string;
    ambiente: string;
    confianca: number | null;
    salvando: boolean;
    erro: string | null;
    onAlterar: (valor: number) => void;
    onAtualizarUsuario?: (usuario: UsuarioAutenticado) => void;
    onConfigurar: () => void;
    onVoltar: () => void;
    onSair: () => void;
    onNavigate?: (tab: string) => void;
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

function dividirNomeSobrenome(nomeCompleto: string): { nome: string; sobrenome: string } {
    const partes = nomeCompleto.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) {
        return { nome: 'Usuário', sobrenome: '' };
    }
    if (partes.length === 1) {
        return { nome: partes[0], sobrenome: '' };
    }
    return {
        nome: partes[0],
        sobrenome: partes.slice(1).join(' ')
    };
}

export function MobileSettings({
                                   nome,
                                   email,
                                   ambiente,
                                   confianca,
                                   salvando,
                                   erro,
                                   onAlterar,
                                   onAtualizarUsuario,
                                   onConfigurar,
                                   onVoltar,
                                   onSair,
                                   onNavigate,
                                   alertasFisicos
                               }: Props) {
    const [modalAberto, setModalAberto] = useState<'editar' | 'senha' | 'preferencias' | null>(null);

    const usuarioAtual = obterUsuario();
    const iniciais = dividirNomeSobrenome(nome);

    const [nomeEdit, setNomeEdit] = useState(usuarioAtual?.nome || iniciais.nome);
    const [sobrenomeEdit, setSobrenomeEdit] = useState(usuarioAtual?.sobrenome || iniciais.sobrenome);
    const [emailEdit, setEmailEdit] = useState(email || usuarioAtual?.email || '');

    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    const [preferencias, setPreferencias] = useState<PreferenciasMobile>(
        () => lerPreferenciasIniciais()
    );

    const [salvandoModal, setSalvandoModal] = useState(false);
    const [erroModal, setErroModal] = useState<string | null>(null);
    const [sucessoModal, setSucessoModal] = useState<string | null>(null);

    useEffect(() => {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(nome);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(email || atual?.email || '');
    }, [nome, email]);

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

    function abrirModal(tipo: 'editar' | 'senha' | 'preferencias') {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(nome);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(email || atual?.email || '');
        setNovaSenha('');
        setConfirmarSenha('');
        setErroModal(null);
        setSucessoModal(null);
        setModalAberto(tipo);
    }

    async function handleSalvarPerfil(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvandoModal) return;

        const idUsuario = obterUsuario()?.id;
        if (!idUsuario) {
            setErroModal('Sessão inválida. Faça login novamente.');
            return;
        }

        if (!nomeEdit.trim() || !emailEdit.trim()) {
            setErroModal('Preencha o nome e o e-mail.');
            return;
        }

        setSalvandoModal(true);
        setErroModal(null);
        setSucessoModal(null);

        try {
            const atualizado = await atualizarDadosUsuario(idUsuario, {
                nome: nomeEdit.trim(),
                sobrenome: sobrenomeEdit.trim(),
                email: emailEdit.trim()
            });
            onAtualizarUsuario?.(atualizado);
            setSucessoModal('Perfil atualizado com sucesso.');
        } catch (err) {
            setErroModal(
                err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.'
            );
        } finally {
            setSalvandoModal(false);
        }
    }

    async function handleSalvarSenha(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvandoModal) return;

        const idUsuario = obterUsuario()?.id;
        if (!idUsuario) {
            setErroModal('Sessão inválida. Faça login novamente.');
            return;
        }

        if (novaSenha.length < 6) {
            setErroModal('A nova senha deve ter no mínimo 6 caracteres.');
            return;
        }

        if (novaSenha !== confirmarSenha) {
            setErroModal('As senhas não coincidem.');
            return;
        }

        setSalvandoModal(true);
        setErroModal(null);
        setSucessoModal(null);

        try {
            const atualizado = await atualizarDadosUsuario(idUsuario, {
                nome: nomeEdit.trim() || iniciais.nome,
                sobrenome: sobrenomeEdit.trim() || iniciais.sobrenome,
                email: emailEdit.trim() || email,
                senha: novaSenha
            });
            onAtualizarUsuario?.(atualizado);
            setNovaSenha('');
            setConfirmarSenha('');
            setSucessoModal('Senha alterada com sucesso.');
        } catch (err) {
            setErroModal(
                err instanceof Error ? err.message : 'Não foi possível alterar a senha.'
            );
        } finally {
            setSalvandoModal(false);
        }
    }

    function handleSalvarPreferencias(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        try {
            localStorage.setItem(STORAGE_PREFERENCIAS_KEY, JSON.stringify(preferencias));
            document.documentElement.classList.toggle(
                'alto-contraste',
                Boolean(preferencias.altoContraste)
            );
            setErroModal(null);
            setSucessoModal('Preferências salvas com sucesso.');
        } catch {
            setErroModal('Não foi possível salvar as preferências localmente.');
        }
    }

    return (
        <section className="flex-1 bg-[#F8F7FA] flex flex-col font-sans relative overflow-hidden text-gray-800">
            <div className="w-full h-7 bg-[#4C3B78] shrink-0" />

            <div className="flex-1 p-4 pb-24 overflow-y-auto">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between mb-4 mt-2">
                    <button
                        type="button"
                        onClick={onVoltar}
                        aria-label="Voltar"
                        className="p-1.5 rounded-xl text-gray-700 hover:text-[#5D4A88] hover:bg-purple-50 transition-colors cursor-pointer"
                    >
                        <ChevronLeft size={22} strokeWidth={2.2} />
                    </button>

                    <h1 className="text-lg font-bold text-[#5D4A88] tracking-tight">
                        Meu perfil
                    </h1>

                    <div className="w-8" />
                </div>

                <p className="text-xs text-gray-500 mb-4">
                    Gerencie sua conta, ambiente e alertas
                </p>

                {/* Cartão do usuário */}
                <div className="rounded-[20px] bg-white p-4 mb-3.5 border border-gray-100 shadow-xs flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#EEE8FC] text-[#5D4A88] flex items-center justify-center shrink-0">
                        <User size={22} strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-gray-900 truncate">{nome}</p>
                        <p className="text-xs text-gray-500 truncate">{email}</p>
                        <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Conta ativa
                        </span>
                    </div>
                </div>

                {/* Conta e preferências */}
                <div className="rounded-[20px] bg-white mb-3.5 border border-gray-100 shadow-xs overflow-hidden">
                    <button
                        type="button"
                        onClick={() => abrirModal('editar')}
                        className="w-full p-4 flex items-center justify-between gap-3 border-b border-gray-100 hover:bg-purple-50/40 transition-colors text-left cursor-pointer"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                                <Pencil size={17} strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-800">Editar perfil</p>
                                <p className="text-[11px] text-gray-500 truncate">Nome, sobrenome e e-mail</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 shrink-0" />
                    </button>

                    <button
                        type="button"
                        onClick={() => abrirModal('senha')}
                        className="w-full p-4 flex items-center justify-between gap-3 border-b border-gray-100 hover:bg-purple-50/40 transition-colors text-left cursor-pointer"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                                <LockKeyhole size={17} strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-800">Alterar senha</p>
                                <p className="text-[11px] text-gray-500 truncate">Atualize sua senha de acesso</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 shrink-0" />
                    </button>

                    <button
                        type="button"
                        onClick={() => abrirModal('preferencias')}
                        className="w-full p-4 flex items-center justify-between gap-3 hover:bg-purple-50/40 transition-colors text-left cursor-pointer"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                                <SlidersHorizontal size={17} strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-800">Preferências</p>
                                <p className="text-[11px] text-gray-500 truncate">
                                    {preferencias.altoContraste
                                        ? 'Alto contraste ativado • Alertas visuais'
                                        : 'Alertas visuais e alto contraste'}
                                </p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 shrink-0" />
                    </button>
                </div>

                {/* Ambiente atual */}
                <div className="rounded-[20px] bg-white p-4 mb-3.5 border border-gray-100 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                                <MapPin size={18} strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400 block">
                                    Ambiente atual
                                </span>
                                <strong className="text-xs font-bold text-gray-800 capitalize block truncate">
                                    {ambiente}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onConfigurar}
                        className="w-full mt-3.5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#5D4A88] hover:text-[#4C3B78] cursor-pointer"
                    >
                        <span>Configurar ambiente e sons</span>
                        <ChevronRight size={16} strokeWidth={2.2} />
                    </button>
                </div>

                {/* Confiança mínima */}
                <div className="rounded-[20px] bg-white p-4 mb-3.5 border border-gray-100 shadow-xs">
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                            <Sliders size={16} strokeWidth={2} />
                        </div>
                        <label
                            htmlFor="confianca-mobile"
                            className="text-xs font-bold text-gray-800"
                        >
                            Confiança mínima
                        </label>
                    </div>

                    <select
                        id="confianca-mobile"
                        disabled={salvando || confianca === null}
                        value={confianca ?? ''}
                        onChange={(e) => onAlterar(Number(e.target.value))}
                        className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-xs font-medium text-gray-800 focus:outline-none focus:border-[#5D4A88]"
                    >
                        {confianca === null && <option value="">Indisponível</option>}
                        {[50, 60, 70, 80, 90].map((n) => (
                            <option key={n} value={n}>
                                {n}%
                            </option>
                        ))}
                    </select>

                    {salvando && (
                        <p className="text-xs text-[#5D4A88] font-medium mt-2">
                            Salvando...
                        </p>
                    )}

                    {erro && (
                        <p role="alert" className="text-xs text-red-600 mt-2">
                            {erro}
                        </p>
                    )}
                </div>

                {/* Flash e vibração */}
                <div className="rounded-[20px] bg-white p-4 mb-4 border border-gray-100 shadow-xs">
                    <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="w-8 h-8 rounded-xl bg-[#F3EFFA] text-[#5D4A88] flex items-center justify-center shrink-0">
                            <Zap size={16} strokeWidth={2} />
                        </div>
                        <h2 className="text-xs font-bold text-gray-800">
                            Flash e vibração
                        </h2>
                    </div>

                    <p className="text-[11px] text-gray-500 mb-3.5 pl-10.5">
                        {alertasFisicos.ativo
                            ? 'Alertas físicos habilitados nesta sessão.'
                            : 'Alertas físicos desativados.'}
                    </p>

                    <button
                        type="button"
                        disabled={alertasFisicos.ocupado}
                        onClick={() => void alertasFisicos.testar()}
                        className="w-full bg-[#5D4A88] hover:bg-[#4C3B78] transition-colors text-white rounded-xl py-3 px-4 text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                    >
                        {alertasFisicos.ocupado
                            ? 'Testando...'
                            : alertasFisicos.ativo
                                ? 'Testar flash e vibração'
                                : 'Ativar e testar flash e vibração'}
                    </button>

                    {alertasFisicos.ativo && (
                        <button
                            type="button"
                            onClick={alertasFisicos.desativar}
                            className="w-full mt-2.5 py-2 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                            Desativar alertas físicos
                        </button>
                    )}

                    {alertasFisicos.mensagem && (
                        <p role="status" className="text-xs mt-3 text-gray-600 leading-relaxed">
                            {alertasFisicos.mensagem}
                        </p>
                    )}
                </div>

                {/* Sair da conta */}
                <button
                    type="button"
                    onClick={onSair}
                    className="w-full rounded-xl bg-white hover:bg-red-50 border border-red-200 py-3 px-4 text-red-600 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                    <LogOut size={16} strokeWidth={2} />
                    <span>Sair da conta</span>
                </button>
            </div>

            <BottomNav activeTab="perfil" onNavigate={onNavigate} />

            {/* Modal Editar Perfil / Alterar Senha / Preferências */}
            {modalAberto && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                    onClick={() => setModalAberto(null)}
                >
                    <div
                        className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-base font-bold text-[#5D4A88]">
                                {modalAberto === 'editar'
                                    ? 'Editar perfil'
                                    : modalAberto === 'senha'
                                        ? 'Alterar senha'
                                        : 'Preferências'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalAberto(null)}
                                aria-label="Fechar"
                                className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {modalAberto === 'editar' ? (
                            <form onSubmit={handleSalvarPerfil} className="flex flex-col gap-3">
                                <div>
                                    <label className="block text-[11px] font-bold text-[#5D4A88] mb-1">Nome</label>
                                    <input
                                        type="text"
                                        required
                                        value={nomeEdit}
                                        onChange={(e) => setNomeEdit(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:border-[#5D4A88]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-[#5D4A88] mb-1">Sobrenome</label>
                                    <input
                                        type="text"
                                        value={sobrenomeEdit}
                                        onChange={(e) => setSobrenomeEdit(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:border-[#5D4A88]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-[#5D4A88] mb-1">E-mail</label>
                                    <input
                                        type="email"
                                        required
                                        value={emailEdit}
                                        onChange={(e) => setEmailEdit(e.target.value)}
                                        placeholder="nome@exemplo.com"
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:border-[#5D4A88]"
                                    />
                                </div>

                                {erroModal && (
                                    <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-xl">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="flex gap-2 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setModalAberto(null)}
                                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 py-2.5 rounded-xl bg-[#5D4A88] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Salvar'}
                                    </button>
                                </div>
                            </form>
                        ) : modalAberto === 'senha' ? (
                            <form onSubmit={handleSalvarSenha} className="flex flex-col gap-3">
                                <div>
                                    <label className="block text-[11px] font-bold text-[#5D4A88] mb-1">Nova senha</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={novaSenha}
                                        onChange={(e) => setNovaSenha(e.target.value)}
                                        placeholder="Mínimo de 6 caracteres"
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:border-[#5D4A88]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-[#5D4A88] mb-1">Confirmar nova senha</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={confirmarSenha}
                                        onChange={(e) => setConfirmarSenha(e.target.value)}
                                        placeholder="Repita a nova senha"
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:border-[#5D4A88]"
                                    />
                                </div>

                                {erroModal && (
                                    <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-xl">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="flex gap-2 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setModalAberto(null)}
                                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 py-2.5 rounded-xl bg-[#5D4A88] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Alterar'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleSalvarPreferencias} className="flex flex-col gap-3">
                                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer">
                                    <div>
                                        <span className="text-xs font-bold text-gray-800 block">
                                            Alerta visual em tela cheia
                                        </span>
                                        <span className="text-[11px] text-gray-500 block">
                                            Destaque imediato ao detectar sons
                                        </span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferencias.alertaTelaCheia}
                                        onChange={(e) =>
                                            setPreferencias((prev) => ({
                                                ...prev,
                                                alertaTelaCheia: e.target.checked
                                            }))
                                        }
                                        className="w-4 h-4 accent-[#5D4A88]"
                                    />
                                </label>

                                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer">
                                    <div>
                                        <span className="text-xs font-bold text-gray-800 block">
                                            Alto contraste na leitura
                                        </span>
                                        <span className="text-[11px] text-gray-500 block">
                                            Reforça o contraste visual da interface
                                        </span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferencias.altoContraste}
                                        onChange={(e) =>
                                            setPreferencias((prev) => ({
                                                ...prev,
                                                altoContraste: e.target.checked
                                            }))
                                        }
                                        className="w-4 h-4 accent-[#5D4A88]"
                                    />
                                </label>

                                {erroModal && (
                                    <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-xl">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="flex gap-2 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setModalAberto(null)}
                                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-2.5 rounded-xl bg-[#5D4A88] text-white text-xs font-bold cursor-pointer"
                                    >
                                        Salvar
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}