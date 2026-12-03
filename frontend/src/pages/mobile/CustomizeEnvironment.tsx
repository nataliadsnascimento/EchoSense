import { useEffect, useState } from 'react';
import { obterToken } from '../../services/autenticacao';
import { listarAmbientes, obterOuCriarAmbiente } from '../../services/ambientes';
import { recomendacoesPorAmbiente, consultarSonsAmbiente, salvarSonsAmbiente } from '../../services/preferenciasSons';
import type { TipoAmbiente } from '../../services/preferenciasSons';
import logoIcon from '../../assets/som.png';

interface Props {
    onFinish: () => void;
    tipo: string;
    nome: string;
}

export function CustomizeEnvironment({ onFinish, tipo, nome }: Props) {
    const [selecionados, setSelecionados] = useState<string[]>([]);
    const [pronto, setPronto] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const ambienteTipo: TipoAmbiente =
        tipo === 'casa' || tipo === 'trabalho' || tipo === 'rua' ? tipo : 'outro';

    const opcoes = recomendacoesPorAmbiente[ambienteTipo];

    useEffect(() => {
        let cancelado = false;

        setPronto(false);
        setErro('');

        const token = obterToken();

        if (!token) {
            setErro('Sessão indisponível.');
            return;
        }

        async function carregar() {
            try {
                const ambientes = await listarAmbientes();

                if (cancelado || obterToken() !== token) return;

                const existenteDoUsuario = ambientes.find(
                    (a) =>
                        !a.padrao &&
                        typeof a.idUsuario === 'number' &&
                        a.nomeAmbiente.toLowerCase() === nome.toLowerCase() &&
                        a.tipoAmbiente.toLowerCase() === ambienteTipo
                );

                const indices = existenteDoUsuario
                    ? await consultarSonsAmbiente(existenteDoUsuario.id, token!)
                    : null;

                if (cancelado || obterToken() !== token) return;

                setSelecionados(
                    opcoes
                        .filter((o) =>
                            indices === null
                                ? o.padrao
                                : o.indices.some((i) => indices.includes(i))
                        )
                        .map((o) => o.key)
                );

                setPronto(true);
            } catch (e) {
                if (!cancelado) {
                    setErro(e instanceof Error ? e.message : 'Falha ao carregar preferências.');
                }
            }
        }

        void carregar();

        return () => {
            cancelado = true;
        };
    }, [nome, ambienteTipo, tentativa]);

    async function salvar() {
        const token = obterToken();

        if (!token || !pronto || salvando) return;

        setSalvando(true);
        setErro('');

        try {
            const ambiente = await obterOuCriarAmbiente(nome, ambienteTipo);

            if (obterToken() !== token) return;

            await salvarSonsAmbiente(
                ambiente.id,
                opcoes.filter((o) => selecionados.includes(o.key)).flatMap((o) => o.indices),
                token
            );

            if (obterToken() === token) onFinish();
        } catch (e) {
            setErro(e instanceof Error ? e.message : 'Falha ao salvar.');
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="h-full bg-[#F8F7FA] flex flex-col justify-between font-sans relative overflow-hidden p-5">
            <div className="absolute top-0 left-0 right-0 h-4 bg-[#5D4A88]"></div>

            {/* Cabeçalho */}
            <div className="flex justify-between items-center mt-3 z-10">
                <div></div>
                <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 p-1.5">
                    <img src={logoIcon} alt="Ícone EchoSense" className="w-full h-full object-contain" />
                </div>
            </div>

            {/* Conteúdo Central */}
            <div className="flex flex-col items-center my-auto z-10 w-full">
                <div className="text-center mb-4">
                    <h2 className="text-[20px] font-bold text-[#5D4A88] leading-tight">
                        Personalize seu ambiente
                    </h2>
                    <p className="text-gray-400 text-xs mt-1 max-w-[280px]">
                        Selecione os sons que você deseja monitorar neste ambiente.
                    </p>
                </div>

                <div className="w-full bg-white rounded-[24px] p-4 shadow-sm border border-gray-100">
                    <span className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wide">
                        Sons recomendados para <strong className="text-[#5D4A88]">{nome}</strong>
                    </span>

                    <div className="flex flex-col gap-2">
                        {opcoes.map((item) => (
                            <label
                                key={item.key}
                                className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                                <span className="text-xs font-medium text-gray-700">{item.label}</span>
                                <input
                                    type="checkbox"
                                    checked={selecionados.includes(item.key)}
                                    disabled={!pronto || salvando}
                                    onChange={() =>
                                        setSelecionados((prev) =>
                                            prev.includes(item.key)
                                                ? prev.filter((k) => k !== item.key)
                                                : [...prev, item.key]
                                        )
                                    }
                                    className="w-4 h-4 rounded text-[#5D4A88] focus:ring-[#5D4A88] accent-[#5D4A88]"
                                />
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {erro && (
                <p role="alert" className="text-xs text-red-600">
                    {erro}{' '}
                    {!pronto && (
                        <button type="button" onClick={() => setTentativa((v) => v + 1)} className="underline">
                            Tentar novamente
                        </button>
                    )}
                </p>
            )}

            {/* Botão Inferior */}
            <div className="flex flex-col items-center mb-1 z-10">
                <button
                    type="button"
                    onClick={() => void salvar()}
                    disabled={!pronto || salvando}
                    className="w-full bg-[#5D4A88] hover:bg-[#4A2E7A] transition-colors text-white py-3.5 rounded-xl font-bold text-sm shadow-md"
                >
                    {salvando ? 'Salvando...' : !pronto ? 'Carregando...' : 'Continuar'}
                </button>
            </div>
        </div>
    );
}