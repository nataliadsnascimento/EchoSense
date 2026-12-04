export const STORAGE_PREFERENCIAS_KEY = '@echosense:preferencias_usuario';

export interface PreferenciasPiscarTela {
    piscarTelaAtual: boolean;
    piscarTelaAdicional: boolean;
}

export function lerPreferenciasPiscarTela(): PreferenciasPiscarTela {
    try {
        const bruto = localStorage.getItem(STORAGE_PREFERENCIAS_KEY);
        if (!bruto) {
            return { piscarTelaAtual: true, piscarTelaAdicional: false };
        }
        const parsed = JSON.parse(bruto) as Record<string, unknown>;
        return {
            piscarTelaAtual:
                typeof parsed.piscarTelaAtual === 'boolean'
                    ? parsed.piscarTelaAtual
                    : typeof parsed.alertaTelaCheia === 'boolean'
                        ? parsed.alertaTelaCheia
                        : true,
            piscarTelaAdicional:
                typeof parsed.piscarTelaAdicional === 'boolean'
                    ? parsed.piscarTelaAdicional
                    : false
        };
    } catch {
        return { piscarTelaAtual: true, piscarTelaAdicional: false };
    }
}

export function salvarPreferenciasPiscarTela(
    parcial: Partial<PreferenciasPiscarTela>
): PreferenciasPiscarTela {
    const atual = lerPreferenciasPiscarTela();
    const proximo: PreferenciasPiscarTela = {
        ...atual,
        ...parcial
    };
    localStorage.setItem(STORAGE_PREFERENCIAS_KEY, JSON.stringify(proximo));
    return proximo;
}

export function notificarMonitorAdicional(som: string, confianca?: string | number): void {
    try {
        const win = window.open(
            '',
            'echosense_monitor_adicional',
            'popup=yes,width=960,height=700'
        );
        if (!win) return;

        win.document.open();
        win.document.write(`
            <!doctype html>
            <html>
              <head>
                <title>EchoSense — Alerta (Monitor Adicional)</title>
                <style>
                  @keyframes piscar {
                    0%, 100% { background: #2b0610; }
                    50% { background: #991b1b; }
                  }
                  body {
                    margin: 0;
                    height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    font-family: system-ui, sans-serif;
                    color: #fff;
                    animation: piscar 0.8s infinite;
                  }
                  h1 { font-size: 2.5rem; margin: 0 0 0.5rem; }
                  p { font-size: 1.25rem; opacity: 0.9; margin: 0; }
                </style>
              </head>
              <body>
                <h1>ALERTA: ${som}</h1>
                <p>${confianca !== undefined ? `Confiança: ${confianca}` : 'Som detectado pelo EchoSense'}</p>
              </body>
            </html>
        `);
        win.document.close();
    } catch {
    }
}