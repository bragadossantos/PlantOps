import { Link } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import { useAutenticacao } from "./ContextoAutenticacao";

export function PaginaInicio() {
  const { utilizador } = useAutenticacao();

  return (
    <LayoutApp>
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Sessão iniciada · Semana 3
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          Olá, {utilizador?.nome ?? "Equipa"}
        </h1>
        <p className="mt-2 text-slate-300">
          Estás autenticado com o perfil{" "}
          <strong className="text-white">{utilizador?.perfil_rotulo}</strong>.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Link
            to="/equipamentos"
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 transition hover:bg-emerald-500/20"
          >
            <p className="text-xs text-emerald-300">Catálogo</p>
            <p className="mt-1 text-sm font-semibold text-white">
              Locais e Equipamentos →
            </p>
          </Link>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Autenticação</p>
            <p className="mt-1 text-sm font-semibold text-white">
              JWT + 4 Perfis
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Próximo módulo</p>
            <p className="mt-1 text-sm font-semibold text-white">
              Ordens de Serviço
            </p>
          </div>
        </div>
      </section>
    </LayoutApp>
  );
}
