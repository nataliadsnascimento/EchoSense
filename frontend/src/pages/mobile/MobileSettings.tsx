import { ChevronLeft } from 'lucide-react';

interface Props {
    nome: string;
    email: string;
    ambiente: string;
    confianca: number | null;
    salvando: boolean;
    erro: string | null;
    onAlterar: (valor: number) => void;
    onConfigurar: () => void;
    onVoltar: () => void;
    onSair: () => void;
}

export function MobileSettings({
    nome, email, ambiente, confianca, salvando,
    erro, onAlterar, onConfigurar, onVoltar, onSair
}: Props) {

    return (
        <section className="flex-1 overflow-y-auto bg-[#F8F7FA] p-5 text-gray-800">

            <button onClick={onVoltar} className="text-[#5D4A88] flex items-center gap-1">
                <ChevronLeft size={20}/> Voltar
            </button>

            <h1 className="text-xl font-bold text-[#5D4A88] my-5">
                Perfil e configurações
            </h1>

            <div className="rounded-2xl bg-white p-4 mb-4">
                <strong>{nome}</strong>
                <p className="text-sm text-gray-500 break-all">{email}</p>
            </div>

            <div className="rounded-2xl bg-white p-4 mb-4">

                <p className="text-xs text-gray-500">Ambiente atual</p>

                <strong>{ambiente}</strong>

                <button
                    onClick={onConfigurar}
                    className="block mt-3 text-sm font-bold text-[#5D4A88]"
                >
                    Configurar ambiente e sons
                </button>

            </div>

            <div className="rounded-2xl bg-white p-4 mb-4">

                <label htmlFor="confianca-mobile" className="block text-sm font-bold mb-2">
                    Confiança mínima
                </label>

                <select
                    id="confianca-mobile"
                    disabled={salvando || confianca === null}
                    value={confianca ?? ''}
                    onChange={e => onAlterar(Number(e.target.value))}
                    className="w-full border rounded-xl p-2"
                >

                    {confianca === null && <option value="">Indisponível</option>}

                    {[50,60,70,80,90].map(n =>
                        <option key={n} value={n}>{n}%</option>
                    )}

                </select>

                {salvando && <p className="text-xs mt-2">Salvando...</p>}

                {erro && <p role="alert" className="text-xs text-red-600 mt-2">{erro}</p>}

            </div>

            <button
                onClick={onSair}
                className="w-full rounded-xl bg-[#5D4A88] py-3 text-white font-bold"
            >
                Sair da conta
            </button>

        </section>
    );
}
