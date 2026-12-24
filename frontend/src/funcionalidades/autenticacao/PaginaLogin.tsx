import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAutenticacao } from "./ContextoAutenticacao";

export function PaginaLogin() {
  const { entrar } = useAutenticacao();
  const navegar = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aSubmeter, setASubmeter] = useState(false);

  async function lidarComSubmissao(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);
    setASubmeter(true);

    try {
      await entrar(email.trim(), password);
      navegar("/", { replace: true });
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao iniciar sessão.",
      );
    } finally {
      setASubmeter(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-6 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Manutenção Industrial
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          PlantOps
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Inicia sessão com a tua conta para aceder às ordens e equipamentos.
        </p>

        <form onSubmit={lidarComSubmissao} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-300"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tecnico@plantops.local"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-300"
            >
              Palavra-passe
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
            >
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={aSubmeter}
            className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {aSubmeter ? "A entrar..." : "Entrar"}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs text-slate-400">
          <p className="font-medium text-slate-300">Contas de demonstração</p>
          <p className="mt-1">
            <code>admin@plantops.local</code> ·{" "}
            <code>supervisor@plantops.local</code>
          </p>
          <p>
            <code>gestor@plantops.local</code> ·{" "}
            <code>tecnico@plantops.local</code>
          </p>
          <p className="mt-1 text-slate-500">
            Palavra-passe local: <code>PlantOps123!</code>
          </p>
        </div>
      </section>
    </main>
  );
}
