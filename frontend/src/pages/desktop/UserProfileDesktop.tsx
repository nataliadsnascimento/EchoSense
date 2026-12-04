import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

import {
    Bell,
    ChevronDown,
    ChevronRight,
    House,
    UserRound,
    Pencil,
    LockKeyhole,
    MonitorSmartphone,
    SlidersHorizontal,
    Gauge,
    X,
    Laptop,
    Smartphone,
    Tablet,
    CheckCircle2,
    Eye,
    EyeOff,
    Check,
    Circle
} from 'lucide-react';

import { SidebarDesktop } from '../../components/SidebarDesktop';
import {
    atualizarDadosUsuario,
    obterUsuario,
    type UsuarioAutenticado
} from '../../services/autenticacao';

interface UserProfileDesktopProps {
    userName: string;
    userEmail: string;
    currentEnvironment?: string;
    confiancaMinima?: number | null;
    salvandoConfianca?: boolean;
    erroConfianca?: string | null;
    onAlterarConfianca?: (valor: number) => void;
    onAtualizarUsuario?: (usuario: UsuarioAutenticado) => void;
    onNavigate?: (pagina: string) => void;
    onLogout?: () => void;
}

interface DispositivoConectado {
    id: string;
    nome: string;
    detalhe: string;
    tipo: 'desktop' | 'mobile' | 'tablet';
    atual?: boolean;
    ultimoAcesso: string;
}

interface PreferenciasUsuario {
    alertaTelaCheia: boolean;
    altoContraste: boolean;
}

const STORAGE_DISPOSITIVOS_KEY = '@echosense:dispositivos_usuario';
const STORAGE_PREFERENCIAS_KEY = '@echosense:preferencias_usuario';

function detectarDispositivoAtual(): DispositivoConectado {
    if (typeof navigator === 'undefined') {
        return {
            id: 'atual',
            nome: 'Navegador Web',
            detalhe: 'Sessão desktop',
            tipo: 'desktop',
            atual: true,
            ultimoAcesso: 'Ativo agora'
        };
    }

    const ua = navigator.userAgent;
    const sistema = ua.includes('Windows')
        ? 'Windows'
        : ua.includes('Mac')
            ? 'macOS'
            : ua.includes('Linux')
                ? 'Linux'
                : 'Computador';

    const navegador = ua.includes('Edg/')
        ? 'Microsoft Edge'
        : ua.includes('Chrome/')
            ? 'Google Chrome'
            : ua.includes('Firefox/')
                ? 'Mozilla Firefox'
                : 'Navegador Web';

    return {
        id: 'atual',
        nome: `${sistema} (${navegador})`,
        detalhe: 'Este dispositivo • Sessão principal',
        tipo: 'desktop',
        atual: true,
        ultimoAcesso: 'Ativo agora'
    };
}

function carregarDispositivosIniciais(): DispositivoConectado[] {
    const atual = detectarDispositivoAtual();

    try {
        const salvo = localStorage.getItem(STORAGE_DISPOSITIVOS_KEY);
        if (salvo) {
            const lista = JSON.parse(salvo) as DispositivoConectado[];
            if (Array.isArray(lista) && lista.length > 0) {
                return [atual, ...lista.filter((item) => item.id !== 'atual')];
            }
        }
    } catch {
    }

    return [
        atual,
        {
            id: 'mobile-1',
            nome: 'Smartphone Android',
            detalhe: 'App EchoSense • Alertas físicos ativos',
            tipo: 'mobile',
            ultimoAcesso: 'Sincronizado hoje'
        },
        {
            id: 'tablet-1',
            nome: 'Painel Sala de Estar',
            detalhe: 'Monitoramento contínuo de ambiente',
            tipo: 'tablet',
            ultimoAcesso: 'Há 2 horas'
        }
    ];
}

function carregarPreferenciasIniciais(): PreferenciasUsuario {
    try {
        const salvo = localStorage.getItem(STORAGE_PREFERENCIAS_KEY);
        if (salvo) {
            const parsed = JSON.parse(salvo) as Partial<PreferenciasUsuario>;
            return {
                alertaTelaCheia: parsed.alertaTelaCheia ?? true,
                altoContraste: parsed.altoContraste ?? false
            };
        }
    } catch {
    }

    return {
        alertaTelaCheia: true,
        altoContraste: false,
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

function avaliarRestricoesSenha(senha: string, senhaAtual: string) {
    const temTamanhoMinimo = senha.length >= 8;
    const temMaiuscula = /[A-Z]/.test(senha);
    const temMinuscula = /[a-z]/.test(senha);
    const temNumero = /\d/.test(senha);
    const diferenteDaAtual =
        senha.length > 0 &&
        (senhaAtual.length === 0 || senha !== senhaAtual);

    const todasAtendidas =
        temTamanhoMinimo &&
        temMaiuscula &&
        temMinuscula &&
        temNumero &&
        diferenteDaAtual;

    return {
        temTamanhoMinimo,
        temMaiuscula,
        temMinuscula,
        temNumero,
        diferenteDaAtual,
        todasAtendidas
    };
}

export function UserProfileDesktop({
                                       userName,
                                       userEmail,
                                       currentEnvironment,
                                       confiancaMinima = null,
                                       salvandoConfianca = false,
                                       erroConfianca = null,
                                       onAlterarConfianca,
                                       onAtualizarUsuario,
                                       onNavigate,
                                       onLogout
                                   }: UserProfileDesktopProps) {
    const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null);

    const usuarioAtual = obterUsuario();
    const iniciais = dividirNomeSobrenome(userName);

    const [nomeEdit, setNomeEdit] = useState(usuarioAtual?.nome || iniciais.nome);
    const [sobrenomeEdit, setSobrenomeEdit] = useState(usuarioAtual?.sobrenome || iniciais.sobrenome);
    const [emailEdit, setEmailEdit] = useState(userEmail || usuarioAtual?.email || '');

    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [senhaAtual, setSenhaAtual] = useState('');
    const [mostrarSenhaAtual, setMostrarSenhaAtual] = useState(false);
    const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
    const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

    const [dispositivos, setDispositivos] = useState<DispositivoConectado[]>(
        () => carregarDispositivosIniciais()
    );
    const [preferencias, setPreferencias] = useState<PreferenciasUsuario>(
        () => carregarPreferenciasIniciais()
    );

    const [salvandoModal, setSalvandoModal] = useState(false);
    const [erroModal, setErroModal] = useState<string | null>(null);
    const [sucessoModal, setSucessoModal] = useState<string | null>(null);

    useEffect(() => {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(userName);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(userEmail || atual?.email || '');
    }, [userName, userEmail]);

    const opcoesPerfil = [
        {
            id: 'editar',
            titulo: 'Editar perfil',
            descricao: 'Nome, sobrenome e e-mail',
            Icone: Pencil
        },
        {
            id: 'senha',
            titulo: 'Alterar senha',
            descricao: 'Atualize sua senha de acesso',
            Icone: LockKeyhole
        },
        {
            id: 'dispositivos',
            titulo: 'Dispositivos',
            descricao:
                dispositivos.length === 1
                    ? '1 dispositivo conectado'
                    : `${dispositivos.length} dispositivos conectados`,
            Icone: MonitorSmartphone
        },
        {
            id: 'preferencias',
            titulo: 'Preferências',
            descricao: 'Alertas visuais e acessibilidade',
            Icone: SlidersHorizontal
        }
    ];

    const opcaoAberta = opcoesPerfil.find(
        (opcao) => opcao.id === opcaoSelecionada
    );

    const statusSenha = avaliarRestricoesSenha(novaSenha, senhaAtual);
    const senhasConferem =
        confirmarSenha.length > 0 && novaSenha === confirmarSenha;

    function abrirOpcao(id: string) {
        const atual = obterUsuario();
        const partes = dividirNomeSobrenome(userName);
        setNomeEdit(atual?.nome || partes.nome);
        setSobrenomeEdit(atual?.sobrenome || partes.sobrenome);
        setEmailEdit(userEmail || atual?.email || '');
        setSenhaAtual('');
        setNovaSenha('');
        setConfirmarSenha('');
        setMostrarSenhaAtual(false);
        setMostrarNovaSenha(false);
        setMostrarConfirmarSenha(false);
        setErroModal(null);
        setSucessoModal(null);
        setOpcaoSelecionada(id);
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

        if (!senhaAtual.trim()) {
            setErroModal('Informe sua senha atual.');
            return;
        }

        if (novaSenha === senhaAtual) {
            setErroModal('A nova senha não pode ser igual à senha atual.');
            return;
        }

        if (!statusSenha.temTamanhoMinimo) {
            setErroModal('A nova senha deve ter no mínimo 8 caracteres.');
            return;
        }

        if (!statusSenha.temMaiuscula || !statusSenha.temMinuscula || !statusSenha.temNumero) {
            setErroModal('A nova senha deve conter letra maiúscula, letra minúscula e número.');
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
                email: emailEdit.trim() || userEmail,
                senha: novaSenha
            });
            onAtualizarUsuario?.(atualizado);
            setSenhaAtual('');
            setNovaSenha('');
            setConfirmarSenha('');
            setMostrarSenhaAtual(false);
            setMostrarNovaSenha(false);
            setMostrarConfirmarSenha(false);
            setSucessoModal('Senha alterada com sucesso.');
        } catch (err) {
            setErroModal(
                err instanceof Error ? err.message : 'Não foi possível alterar a senha.'
            );
        } finally {
            setSalvandoModal(false);
        }
    }

    function handleRemoverDispositivo(id: string) {
        const atualizados = dispositivos.filter((item) => item.id !== id || item.atual);
        setDispositivos(atualizados);
        try {
            localStorage.setItem(STORAGE_DISPOSITIVOS_KEY, JSON.stringify(atualizados));
        } catch {
        }
        setSucessoModal('Dispositivo desconectado da conta.');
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
        <div className="flex h-screen w-full overflow-hidden bg-[#0F0D18] font-sans text-[#F3F1F8]">

            {/* CONTEÚDO PRINCIPAL */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">

                {/* CABEÇALHO */}
                <header className="flex min-h-[88px] flex-wrap items-center justify-between gap-4 border-b border-[#25213D] bg-[#161324] px-8 py-4 lg:px-10">

                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Meu perfil
                        </h1>

                        <p className="mt-1 text-xs text-[#B4AEC9]">
                            Gerencie suas informações pessoais e preferências
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* AMBIENTE ATUAL */}
                        <div className="flex items-center gap-2 rounded-xl border border-[#352C57] bg-[#241E3B] px-3 py-2 text-[#C4B2FF]">

                            <House size={16} />

                            <div className="text-[10px] leading-tight">
                                <div className="text-white">
                                    Ambiente atual
                                </div>

                                <div className="font-semibold text-[#B4A7DC]">
                                    {currentEnvironment?.trim() || 'Casa'}
                                </div>
                            </div>

                            <ChevronDown size={14} />
                        </div>

                        {/* NOTIFICAÇÕES */}
                        <button
                            type="button"
                            aria-label="Notificações"
                            onClick={() => onNavigate?.('alertas')}
                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2C2747] bg-[#1C1830] text-[#E5E0F5] transition-colors hover:bg-[#25203E] cursor-pointer"
                        >
                            <Bell size={17} />

                            <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#E95767]" />
                        </button>

                        {/* USUÁRIO */}
                        <div className="flex items-center gap-2">

                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                <UserRound size={16} />
                            </div>

                            <span className="max-w-24 truncate text-xs text-[#F3F1F8]">
                                {(userName.trim() || 'Usuário').split(' ')[0]}
                            </span>

                            <ChevronDown
                                size={13}
                                className="text-[#B4AEC9]"
                            />
                        </div>
                    </div>
                </header>

                {/* CONTEÚDO DA PÁGINA */}
                <main className="flex-1 p-6 lg:p-8">

                    <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">

                        {/* COLUNA ESQUERDA: PERFIL + CONFIANÇA MÍNIMA */}
                        <div className="flex flex-col gap-6">
                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-7">

                                {/* FOTO DO USUÁRIO */}
                                <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                    <UserRound
                                        size={49}
                                        strokeWidth={1.3}
                                    />
                                </div>

                                {/* NOME */}
                                <h2 className="text-xl font-bold text-white">
                                    {userName.trim() || 'Usuário'}
                                </h2>

                                {/* E-MAIL */}
                                <p className="mt-2 break-all text-sm text-[#B4AEC9]">
                                    {userEmail || 'email@exemplo.com'}
                                </p>

                                {/* STATUS DA CONTA */}
                                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#254938] bg-[#172E23] px-3 py-1.5 text-xs font-medium text-[#6EE7A8]">

                                    <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7A8]" />

                                    Conta ativa
                                </div>
                            </section>

                            {/* CONFIANÇA MÍNIMA */}
                            <section className="rounded-2xl border border-[#25213D] bg-[#161324] p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                        <Gauge size={18} />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="confianca-desktop"
                                            className="block text-sm font-bold text-white"
                                        >
                                            Confiança mínima
                                        </label>
                                        <span className="text-xs text-[#B4AEC9]">
                                            Limiar para registrar alertas
                                        </span>
                                    </div>
                                </div>

                                <select
                                    id="confianca-desktop"
                                    disabled={salvandoConfianca || confiancaMinima === null || !onAlterarConfianca}
                                    value={confiancaMinima ?? ''}
                                    onChange={(e) => onAlterarConfianca?.(Number(e.target.value))}
                                    className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm font-medium text-white focus:border-[#6C47FF] focus:outline-none disabled:opacity-50"
                                >
                                    {confiancaMinima === null && <option value="">Indisponível</option>}
                                    {[50, 60, 70, 80, 90].map((n) => (
                                        <option key={n} value={n}>
                                            {n}%
                                        </option>
                                    ))}
                                </select>

                                {salvandoConfianca && (
                                    <p className="mt-2 text-xs text-[#C4B2FF]">
                                        Salvando confiança...
                                    </p>
                                )}

                                {erroConfianca && (
                                    <p role="alert" className="mt-2 text-xs text-red-400">
                                        {erroConfianca}
                                    </p>
                                )}
                            </section>
                        </div>

                        {/* CARTÃO CONTA E PREFERÊNCIAS */}
                        <section className="min-h-[340px] rounded-2xl border border-[#25213D] bg-[#161324] px-6 py-5">

                            <h2 className="mb-4 text-base font-bold text-white">
                                Conta e preferências
                            </h2>

                            <div className="flex flex-col">

                                {opcoesPerfil.map((opcao) => {

                                    const Icone = opcao.Icone;

                                    return (
                                        <button
                                            key={opcao.id}
                                            type="button"
                                            onClick={() => abrirOpcao(opcao.id)}
                                            className="flex w-full items-center gap-4 border-b border-[#25213D] px-1 py-4 text-left transition-colors last:border-b-0 hover:bg-[#1E1A33] cursor-pointer"
                                        >

                                            {/* ÍCONE */}
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">

                                                <Icone size={19} />

                                            </div>

                                            {/* INFORMAÇÕES */}
                                            <div className="min-w-0 flex-1">

                                                <h3 className="text-sm font-semibold text-white">
                                                    {opcao.titulo}
                                                </h3>

                                                <p className="mt-1 text-xs text-[#B4AEC9]">
                                                    {opcao.descricao}
                                                </p>

                                            </div>

                                            {/* SETA */}
                                            <ChevronRight
                                                size={18}
                                                className="shrink-0 text-[#9A94B2]"
                                            />
                                        </button>
                                    );
                                })}

                            </div>
                        </section>
                    </div>
                </main>
            </div>

            {/* BARRA LATERAL DO PROJETO */}
            <SidebarDesktop
                activeTab="perfil"
                userName={userName}
                userEmail={userEmail}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />

            {/* MODAL DAS OPÇÕES */}
            {opcaoAberta && (

                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    role="presentation"
                    onClick={() => setOpcaoSelecionada(null)}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-modal-perfil"
                        onClick={(evento) => evento.stopPropagation()}
                        className="w-full max-w-md rounded-2xl border border-[#2C2747] bg-[#161324] p-6 shadow-2xl"
                    >

                        <div className="flex items-center justify-between gap-4">

                            <h2
                                id="titulo-modal-perfil"
                                className="text-lg font-bold text-white"
                            >
                                {opcaoAberta.titulo}
                            </h2>

                            <button
                                type="button"
                                aria-label="Fechar"
                                onClick={() => setOpcaoSelecionada(null)}
                                className="rounded-lg p-2 text-[#B4AEC9] transition-colors hover:bg-[#25203E] hover:text-white cursor-pointer"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {opcaoAberta.id === 'editar' ? (
                            <form onSubmit={handleSalvarPerfil} className="mt-4 flex flex-col gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Nome
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={nomeEdit}
                                        onChange={(e) => setNomeEdit(e.target.value)}
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        Sobrenome
                                    </label>
                                    <input
                                        type="text"
                                        value={sobrenomeEdit}
                                        onChange={(e) => setSobrenomeEdit(e.target.value)}
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#C4B2FF] mb-1.5">
                                        E-mail
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={emailEdit}
                                        onChange={(e) => setEmailEdit(e.target.value)}
                                        placeholder="nome@exemplo.com"
                                        className="w-full rounded-xl border border-[#352C57] bg-[#1C1830] px-4 py-2.5 text-sm text-white focus:border-[#6C47FF] focus:outline-none"
                                    />
                                </div>

                                {erroModal && (
                                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="mt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setOpcaoSelecionada(null)}
                                        className="flex-1 rounded-xl border border-[#352C57] bg-transparent px-4 py-3 text-sm font-semibold text-[#B4AEC9] hover:bg-[#25203E] cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Salvar alterações'}
                                    </button>
                                </div>
                            </form>
                        ) : opcaoAberta.id === 'senha' ? (
                            <form onSubmit={handleSalvarSenha} className="mt-4 flex flex-col gap-3.5">
                                {/* Card: Senha atual */}
                                <div className="rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5">
                                    <label
                                        htmlFor="senha-atual-input"
                                        className="block text-xs font-semibold text-[#C4B2FF] mb-1.5"
                                    >
                                        Senha atual
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="senha-atual-input"
                                            type={mostrarSenhaAtual ? 'text' : 'password'}
                                            required
                                            value={senhaAtual}
                                            onChange={(e) => setSenhaAtual(e.target.value)}
                                            placeholder="Digite sua senha atual"
                                            className="w-full rounded-xl border border-[#352C57] bg-[#131024] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder-[#7F7899] focus:border-[#6C47FF] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setMostrarSenhaAtual((prev) => !prev)}
                                            aria-label={mostrarSenhaAtual ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                                            className="absolute right-2.5 rounded-lg p-1.5 text-[#B4AEC9] transition-colors hover:bg-[#25203E] hover:text-white cursor-pointer"
                                        >
                                            {mostrarSenhaAtual ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Card: Nova senha + checklist de restrições */}
                                <div className="rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5">
                                    <label
                                        htmlFor="nova-senha-input"
                                        className="block text-xs font-semibold text-[#C4B2FF] mb-1.5"
                                    >
                                        Nova senha
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="nova-senha-input"
                                            type={mostrarNovaSenha ? 'text' : 'password'}
                                            required
                                            minLength={8}
                                            value={novaSenha}
                                            onChange={(e) => setNovaSenha(e.target.value)}
                                            placeholder="Crie uma nova senha segura"
                                            className="w-full rounded-xl border border-[#352C57] bg-[#131024] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder-[#7F7899] focus:border-[#6C47FF] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setMostrarNovaSenha((prev) => !prev)}
                                            aria-label={mostrarNovaSenha ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                                            className="absolute right-2.5 rounded-lg p-1.5 text-[#B4AEC9] transition-colors hover:bg-[#25203E] hover:text-white cursor-pointer"
                                        >
                                            {mostrarNovaSenha ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>

                                    <div className="mt-3 rounded-lg border border-[#25213D] bg-[#131024]/80 p-3">
                                        <p className="mb-2 text-[11px] font-semibold text-[#C4B2FF]">
                                            Requisitos da nova senha:
                                        </p>
                                        <ul className="flex flex-col gap-1.5 text-xs">
                                            <li className={`flex items-center gap-2 ${statusSenha.diferenteDaAtual ? 'text-emerald-300' : 'text-[#9A94B2]'}`}>
                                                {statusSenha.diferenteDaAtual ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={12} className="shrink-0 text-[#6E678A]" />}
                                                <span>Diferente da senha atual</span>
                                            </li>
                                            <li className={`flex items-center gap-2 ${statusSenha.temTamanhoMinimo ? 'text-emerald-300' : 'text-[#9A94B2]'}`}>
                                                {statusSenha.temTamanhoMinimo ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={12} className="shrink-0 text-[#6E678A]" />}
                                                <span>Mínimo de 8 caracteres</span>
                                            </li>
                                            <li className={`flex items-center gap-2 ${statusSenha.temMaiuscula ? 'text-emerald-300' : 'text-[#9A94B2]'}`}>
                                                {statusSenha.temMaiuscula ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={12} className="shrink-0 text-[#6E678A]" />}
                                                <span>Pelo menos uma letra maiúscula (A-Z)</span>
                                            </li>
                                            <li className={`flex items-center gap-2 ${statusSenha.temMinuscula ? 'text-emerald-300' : 'text-[#9A94B2]'}`}>
                                                {statusSenha.temMinuscula ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={12} className="shrink-0 text-[#6E678A]" />}
                                                <span>Pelo menos uma letra minúscula (a-z)</span>
                                            </li>
                                            <li className={`flex items-center gap-2 ${statusSenha.temNumero ? 'text-emerald-300' : 'text-[#9A94B2]'}`}>
                                                {statusSenha.temNumero ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={12} className="shrink-0 text-[#6E678A]" />}
                                                <span>Pelo menos um número (0-9)</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Card: Confirmar nova senha */}
                                <div className="rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5">
                                    <label
                                        htmlFor="confirmar-senha-input"
                                        className="block text-xs font-semibold text-[#C4B2FF] mb-1.5"
                                    >
                                        Confirmar nova senha
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="confirmar-senha-input"
                                            type={mostrarConfirmarSenha ? 'text' : 'password'}
                                            required
                                            minLength={8}
                                            value={confirmarSenha}
                                            onChange={(e) => setConfirmarSenha(e.target.value)}
                                            placeholder="Repita a nova senha"
                                            className="w-full rounded-xl border border-[#352C57] bg-[#131024] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder-[#7F7899] focus:border-[#6C47FF] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setMostrarConfirmarSenha((prev) => !prev)}
                                            aria-label={mostrarConfirmarSenha ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                                            className="absolute right-2.5 rounded-lg p-1.5 text-[#B4AEC9] transition-colors hover:bg-[#25203E] hover:text-white cursor-pointer"
                                        >
                                            {mostrarConfirmarSenha ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>

                                    {confirmarSenha.length > 0 && (
                                        <p className={`mt-2 text-xs font-medium ${senhasConferem ? 'text-emerald-300' : 'text-red-300'}`}>
                                            {senhasConferem
                                                ? 'As senhas coincidem.'
                                                : 'As senhas ainda não coincidem.'}
                                        </p>
                                    )}
                                </div>

                                {erroModal && (
                                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="mt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setOpcaoSelecionada(null)}
                                        className="flex-1 rounded-xl border border-[#352C57] bg-transparent px-4 py-3 text-sm font-semibold text-[#B4AEC9] hover:bg-[#25203E] cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoModal}
                                        className="flex-1 rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] disabled:opacity-50 cursor-pointer"
                                    >
                                        {salvandoModal ? 'Salvando...' : 'Alterar senha'}
                                    </button>
                                </div>
                            </form>
                        ) : opcaoAberta.id === 'dispositivos' ? (
                            <div className="mt-4 flex flex-col gap-3">
                                <p className="text-xs text-[#B4AEC9]">
                                    Gerencie os aparelhos autorizados a sincronizar alertas na sua conta.
                                </p>

                                <div className="mt-1 flex flex-col gap-2.5">
                                    {dispositivos.map((disp) => {
                                        const IconeDisp =
                                            disp.tipo === 'mobile'
                                                ? Smartphone
                                                : disp.tipo === 'tablet'
                                                    ? Tablet
                                                    : Laptop;

                                        return (
                                            <div
                                                key={disp.id}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#3B2F63] bg-[#251E3D] text-[#C4B2FF]">
                                                        <IconeDisp size={18} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="truncate text-sm font-semibold text-white">
                                                                {disp.nome}
                                                            </p>
                                                            {disp.atual && (
                                                                <span className="inline-flex items-center gap-1 rounded-full border border-[#254938] bg-[#172E23] px-2 py-0.5 text-[10px] font-medium text-[#6EE7A8]">
                                                                    <CheckCircle2 size={10} />
                                                                    Atual
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="truncate text-xs text-[#B4AEC9] mt-0.5">
                                                            {disp.detalhe}
                                                        </p>
                                                        <p className="text-[11px] text-[#9A94B2] mt-0.5">
                                                            {disp.ultimoAcesso}
                                                        </p>
                                                    </div>
                                                </div>

                                                {!disp.atual && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoverDispositivo(disp.id)}
                                                        className="shrink-0 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
                                                    >
                                                        Desconectar
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setOpcaoSelecionada(null)}
                                    className="mt-3 w-full rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] cursor-pointer"
                                >
                                    Concluir
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSalvarPreferencias} className="mt-4 flex flex-col gap-4">

                                <div className="flex flex-col gap-2.5">
                                    <label className="flex items-center justify-between gap-3 rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5 cursor-pointer">
                                        <div>
                                            <div className="text-sm font-semibold text-white">
                                                Alerta visual em tela cheia
                                            </div>
                                            <div className="text-xs text-[#B4AEC9]">
                                                Exibe destaque imediato ao detectar sons críticos
                                            </div>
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
                                            className="h-4 w-4 accent-[#6C47FF]"
                                        />
                                    </label>

                                    <label className="flex items-center justify-between gap-3 rounded-xl border border-[#2C2747] bg-[#1C1830] p-3.5 cursor-pointer">
                                        <div>
                                            <div className="text-sm font-semibold text-white">
                                                Alto contraste na leitura
                                            </div>
                                            <div className="text-xs text-[#B4AEC9]">
                                                Reforça bordas e tipografia para maior legibilidade
                                            </div>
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
                                            className="h-4 w-4 accent-[#6C47FF]"
                                        />
                                    </label>
                                </div>

                                {erroModal && (
                                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                                        {erroModal}
                                    </p>
                                )}

                                {sucessoModal && (
                                    <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                        {sucessoModal}
                                    </p>
                                )}

                                <div className="mt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setOpcaoSelecionada(null)}
                                        className="flex-1 rounded-xl border border-[#352C57] bg-transparent px-4 py-3 text-sm font-semibold text-[#B4AEC9] hover:bg-[#25203E] cursor-pointer"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 rounded-xl bg-[#6C47FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5836E0] cursor-pointer"
                                    >
                                        Salvar preferências
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}