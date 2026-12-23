export function App() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <section className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Base inicial · Semana 1
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          PlantOps
        </h1>
        <p className="mt-2 text-slate-300">
          Sistema de gestão de manutenção industrial com funcionamento offline,
          ordens de serviço, planos preventivos e indicadores de fiabilidade.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">API</p>
            <p className="mt-1 text-sm font-semibold text-white">Django + DRF</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Interface</p>
            <p className="mt-1 text-sm font-semibold text-white">
              React + Tailwind v4
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Base de Dados</p>
            <p className="mt-1 text-sm font-semibold text-white">
              PostgreSQL Gerido
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
