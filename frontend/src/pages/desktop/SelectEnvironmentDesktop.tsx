import { useState, useEffect } from 'react';
import { obterToken } from '../../services/autenticacao';
import {
    listarAmbientes,
    obterOuCriarAmbiente
} from '../../services/ambientes';
import {
    recomendacoesPorAmbiente,
    consultarSonsAmbiente,
    salvarSonsAmbiente
} from '../../services/preferenciasSons';
import type { TipoAmbiente } from '../../services/preferenciasSons';
import logoIcon from '../../assets/som.png';

interface Props {
    ambienteInicial?: string;
    nomeInicial?: string;
    onNext: (
        ambiente: string,
        outroTexto: string,
        sons: string[]
    ) => void;
}

export function SelectEnvironmentDesktop({
                                             onNext,
                                             ambienteInicial = 'trabalho',
                                             nomeInicial = ''
                                         }: Props) {
    const [ambienteAtivo, setAmbienteAtivo] =
        useState<TipoAmbiente>(
            ambienteInicial === 'casa' ||
            ambienteInicial === 'rua' ||
            ambienteInicial === 'trabalho'
                ? ambienteInicial
                : 'outro'
        );

    const [nomeOutroAmbiente, setNomeOutroAmbiente] =
        useState(nomeInicial);

    const [selecionados, setSelecionados] =
        useState<string[]>([]);

    const [carregadoPara, setCarregadoPara] =
        useState('');

    const [salvando, setSalvando] =
        useState(false);

    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const itensAtuais =
        recomendacoesPorAmbiente[ambienteAtivo];

    const nomePerfil =
        ambienteAtivo === 'outro'
            ? nomeOutroAmbiente.trim()
            : ambienteAtivo === 'casa'
                ? 'Casa'
                : ambienteAtivo === 'rua'
                    ? 'Rua'
                    : 'Trabalho';

    const chave = `${ambienteAtivo}:${nomePerfil}`;
    const pronto = carregadoPara === chave;

    useEffect(() => {
        let cancelado = false;

        setCarregadoPara('');
        setErro('');

        const token = obterToken();

        if (!nomePerfil || !token) return;

        async function carregar() {
            const opcoes = recomendacoesPorAmbiente[ambienteAtivo];
            const padraoKeys = opcoes
                .filter(item => item.padrao)
                .map(item => item.key);

            try {
                const ambientes = await listarAmbientes();

                if (cancelado || obterToken() !== token) return;

                const existente = ambientes.find(
                    item =>
                        item.nomeAmbiente.toLowerCase() ===
                        nomePerfil.toLowerCase() &&
                        item.tipoAmbiente.toLowerCase() ===
                        ambienteAtivo
                );

                let indices: number[] | null = null;

                if (existente) {
                    try {
                        indices = await consultarSonsAmbiente(
                            existente.id,
                            token!
                        );
                    } catch {
                        indices = null;
                    }
                }

                if (cancelado || obterToken() !== token) return;

                setSelecionados(
                    indices === null
                        ? padraoKeys
                        : opcoes
                            .filter(item =>
                                item.indices.some(i => indices!.includes(i))
                            )
                            .map(item => item.key)
                );

                setCarregadoPara(chave);
            } catch {
                if (!cancelado) {
                    setSelecionados(padraoKeys);
                    setCarregadoPara(chave);
                    setErro('Não foi possível carregar os sons salvos; usando recomendações padrão.');
                }
            }
        }

        void carregar();

        return () => {
            cancelado = true;
        };
    }, [ambienteAtivo, nomePerfil, chave, tentativa]);

    const toggleCheckbox = (key: string) => {
        if (!pronto || salvando) return;

        setSelecionados(prev =>
            prev.includes(key)
                ? prev.filter(item => item !== key)
                : [...prev, key]
        );
    };

    const estadoAtualAmbiente =
        Object.fromEntries(
            selecionados.map(key => [key, true])
        );

    async function continuar() {
        const token = obterToken();

        if (!token || !pronto || salvando) return;

        setSalvando(true);
        setErro('');

        try {
            const opcoes = itensAtuais.filter(item =>
                selecionados.includes(item.key)
            );

            const ambiente = await obterOuCriarAmbiente(
                nomePerfil,
                ambienteAtivo
            );

            if (obterToken() !== token) return;

            await salvarSonsAmbiente(
                ambiente.id,
                opcoes.flatMap(item => item.indices),
                token
            );

            if (obterToken() !== token) return;

            onNext(
                ambienteAtivo,
                nomeOutroAmbiente,
                opcoes.map(item => item.label)
            );
        } catch {
            setErro('Não foi possível salvar as preferências.');
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="h-screen w-full flex font-sans overflow-hidden">

            {/* === COLUNA ESQUERDA (Painel Roxo Fixo) === */}
            <div className="w-[45%] lg:w-[40%] bg-[#4A2E7A] h-full p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="absolute bottom-1/2 left-0 w-48 h-48 bg-[#cb19a5]/10 rounded-full blur-3xl -translate-x-1/2"></div>

                <div className="flex items-center gap-3 relative z-10">
                    <div className="bg-white p-2 rounded-xl">
                        <img src={logoIcon} alt="Logo" className="w-6 h-6 object-contain" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-none tracking-wide">EchoSense</h1>
                        <span className="text-[11px] text-purple-200">Sons que viram alerta</span>
                    </div>
                </div>

                <div className="flex-1 flex justify-center items-center relative z-10">
                    <svg width="280" height="280" viewBox="0 0 200 200" className="opacity-80">
                        <g fill="white">
                            {[4, 12, 24, 40, 60, 80, 100, 120, 100, 80, 60, 40, 24, 12, 4].map((height, i) => (
                                <rect key={i} x={10 + i * 12} y={100 - height / 2} width="6" height={height} rx="3" fillOpacity={0.2 + (height/120)*0.8} />
                            ))}
                        </g>
                    </svg>
                </div>

                <div className="relative z-10">
                    <h2 className="text-4xl font-bold mb-4 leading-tight">Personalize seu ambiente.</h2>
                    <p className="text-base text-purple-200 mb-8 max-w-sm leading-relaxed">
                        Tecnologia que transforma sons importantes em alertas visuais e luz para sua segurança.
                    </p>
                    <div className="flex items-center gap-2 text-sm text-purple-300">
                        <span className="w-2 h-2 bg-white rounded-full"></span>
                        Mais autonomia. Mais segurança.
                    </div>
                </div>
            </div>

            {/* === COLUNA DIREITA (Seleção Dinâmica) === */}
            <div className="flex-1 bg-white h-full flex flex-col justify-center px-16 lg:px-32 relative overflow-y-auto">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-[#4A2E7A] mb-2">Personalize seu ambiente</h2>
                    <p className="text-gray-500 text-sm">Selecione o seu perfil e os sons que deseja monitorar.</p>
                </div>

                {/* BOTÕES PARA TROCAR DE AMBIENTE (Agora com "Outro") */}
                <div className="max-w-md mx-auto w-full grid grid-cols-4 gap-2 mb-4">
                    {[
                        { id: 'trabalho', label: '💼 Trabalho' },
                        { id: 'casa', label: '🏠 Em Casa' },
                        { id: 'rua', label: '🌳 Na Rua' },
                        { id: 'outro', label: '⚙️ Outro' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            disabled={salvando}
                            onClick={() => setAmbienteAtivo(tab.id as TipoAmbiente)}
                            className={`py-2.5 px-2 rounded-xl font-bold text-xs transition-all cursor-pointer truncate ${
                                ambienteAtivo === tab.id
                                    ? 'bg-[#4A2E7A] text-white shadow-md'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Se o utilizador escolheu "Outro", aparece um input para ele digitar o nome do ambiente */}
                {ambienteAtivo === 'outro' && (
                    <div className="max-w-md mx-auto w-full mb-4 animate-fade-in">
                        <input
                            type="text"
                            placeholder="Ex: Na faculdade, No ginásio..."
                            value={nomeOutroAmbiente}
                            disabled={salvando}
                            maxLength={100}
                            onChange={(e) => setNomeOutroAmbiente(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#4A2E7A] focus:ring-1 focus:ring-[#4A2E7A] bg-gray-50"
                        />
                    </div>
                )}

                {/* Caixa de Opções Dinâmica */}
                <div className="max-w-md mx-auto w-full bg-white border border-gray-100 shadow-lg rounded-2xl p-6 mb-6">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Sons recomendados para</span>
                    <h3 className="font-bold text-[#4A2E7A] text-lg mb-4 pb-3 border-b border-gray-100 capitalize">
                        {ambienteAtivo === 'trabalho' && 'Estou no trabalho'}
                        {ambienteAtivo === 'casa' && 'Estou em casa'}
                        {ambienteAtivo === 'rua' && 'Estou na rua'}
                        {ambienteAtivo === 'outro' && (nomeOutroAmbiente ? `No(a) ${nomeOutroAmbiente}` : 'Outro ambiente personalizado')}
                    </h3>

                    <div className="flex flex-col gap-3">
                        {itensAtuais.map((item) => (
                            <label key={item.key} className="flex items-center gap-3 cursor-pointer group select-none">
                                <input
                                    type="checkbox"
                                    checked={!!estadoAtualAmbiente[item.key]}
                                    disabled={!pronto || salvando}
                                    onChange={() => toggleCheckbox(item.key)}
                                    className="w-5 h-5 rounded border-gray-300 text-[#4A2E7A] focus:ring-[#4A2E7A] cursor-pointer accent-[#4A2E7A]"
                                />
                                <span className="text-sm text-gray-700 font-medium group-hover:text-gray-900">
                                    {item.label}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="max-w-md mx-auto w-full">
                    {erro && (
                        <div className="mb-3 text-sm text-red-600">
                            {erro}
                            <button
                                className="ml-2 underline"
                                onClick={() => setTentativa(v => v + 1)}
                            >
                                Tentar novamente
                            </button>
                        </div>
                    )}
                    {!pronto && !erro && (
                        <p className="mb-3 text-sm text-gray-500">
                            {nomePerfil
                                ? 'Carregando preferências...'
                                : 'Informe o nome do ambiente.'}
                        </p>
                    )}
                    <button
                        disabled={!pronto || salvando}
                        onClick={() => void continuar()}
                        className="w-full bg-[#4A2E7A] hover:bg-[#382360] transition-colors text-white py-4 rounded-xl font-bold text-base shadow-lg cursor-pointer"
                    >
                        {salvando ? 'Salvando...' : 'Continuar'}
                    </button>
                </div>
            </div>
        </div>
    );
}