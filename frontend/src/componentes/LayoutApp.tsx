import type { ReactNode } from "react";
import { useAutenticacao } from "../funcionalidades/autenticacao/ContextoAutenticacao";

export function LayoutApp({ children }: { children: ReactNode }) {
  const { utilizador, sair } = useAutenticacao();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-slate-950">
              P
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                PlantOps
              </p>
              <p className="text-xs text-slate-400">Gestão de Manutenção</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {utilizador && (
              <div className="text-right">
                <p className="text-sm font-medium text-white">
                  {utilizador.nome}
                </p>
                <p className="text-xs text-emerald-300">
                  {utilizador.perfil_rotulo}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={sair}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
