import { useCallback, useEffect, useState, type FormEvent } from "react";
import { LayoutApp } from "../../componentes/LayoutApp";
import { listarEquipamentos } from "../../servicos/equipamentos";
import {
  criarPlanoPreventivo,
  gerarPreventivasDevidas,
  listarPlanosPreventivos,
} from "../../servicos/preventiva";
import type { Equipamento } from "../../tipos/equipamentos";
import type { PlanoPreventivo } from "../../tipos/preventiva";
import { useAutenticacao } from "../autenticacao/ContextoAutenticacao";

export function PaginaPreventivas() {
  const { utilizador } = useAutenticacao();
  const podeGerir =
    utilizador?.perfil === "supervisor" || utilizador?.perfil === "admin";

  const [planos, setPlanos] = useState<PlanoPreventivo[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [equipamentoId, setEquipamentoId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [intervaloDias, setIntervaloDias] = useState("30");
  const [proximaData, setProximaData] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [aGuardar, setAGuardar] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarPlanosPreventivos();
      setPlanos(lista);
    } catch {
      setErro("Não foi possível carregar os planos preventivos.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    if (!podeGerir) return;
    void listarEquipamentos()
      .then((lista) => {
        setEquipamentos(lista);
        if (lista.length > 0 && !equipamentoId) {
          setEquipamentoId(String(lista[0].id));
        }
      })
      .catch(() => {
        // Ignorado silenciosamente
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [podeGerir]);

  async function lidarComCriacao(evento: FormEvent) {
    evento.preventDefault();
    if (!equipamentoId) return;
    setAGuardar(true);
    setErro(null);
    setMensagem(null);
    try {
      await criarPlanoPreventivo({
        equipamento: Number(equipamentoId),
        titulo: titulo.trim(),
        intervalo_dias: Number(intervaloDias),
        proxima_data: proximaData,
        ativo: true,
      });
      setTitulo("");
      setMostrarForm(false);
      setMensagem("Plano preventivo criado.");
      await carregar();
    } catch {
      setErro("Não foi possível criar o plano preventivo.");
    } finally {
      setAGuardar(false);
    }
  }

  async function lidarComGeracao() {
    setErro(null);
    setMensagem(null);
    try {
      const res = await gerarPreventivasDevidas();
      setMensagem(
        `${res.geradas} ordem(ns) preventiva(s) gerada(s) com sucesso.`,
      );
      await carregar();
    } catch {
      setErro("Erro ao gerar ordens preventivas.");
    }
  }

  const hoje = new Date().toISOString().slice(0, 10);

  return (
    <LayoutApp>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Manutenção Preventiva
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Planos periódicos por intervalo de dias e próximas datas.
          </p>
        </div>

        {podeGerir && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void lidarComGeracao()}
              className="rounded-lg border border-emerald-500/50 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/10"
            >
              Gerar devidas
            </button>
            <button
              type="button"
              onClick={() => setMostrarForm((v) => !v)}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {mostrarForm ? "Cancelar" : "+ Novo plano"}
            </button>
          </div>
        )}
      </div>

      {mostrarForm && podeGerir && (
        <form
          onSubmit={lidarComCriacao}
          className="mt-6 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label
              htmlFor="prev-eq"
              className="block text-xs font-medium text-slate-300"
            >
              Equipamento
            </label>
            <select
              id="prev-eq"
              required
              value={equipamentoId}
              onChange={(e) => setEquipamentoId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {equipamentos.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.codigo} — {eq.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="prev-titulo"
              className="block text-xs font-medium text-slate-300"
            >
              Título
            </label>
            <input
              id="prev-titulo"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Limpeza de condensador"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="prev-intervalo"
              className="block text-xs font-medium text-slate-300"
            >
              Intervalo (dias)
            </label>
            <input
              id="prev-intervalo"
              type="number"
              min={1}
              required
              value={intervaloDias}
              onChange={(e) => setIntervaloDias(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="prev-data"
              className="block text-xs font-medium text-slate-300"
            >
              Próxima data
            </label>
            <input
              id="prev-data"
              type="date"
              required
              value={proximaData}
              onChange={(e) => setProximaData(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="submit"
              disabled={aGuardar}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {aGuardar ? "A guardar..." : "Guardar plano"}
            </button>
          </div>
        </form>
      )}

      {mensagem && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {mensagem}
        </div>
      )}

      {erro && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {erro}
        </div>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
        {carregando ? (
          <p className="p-6 text-sm text-slate-400">A carregar planos...</p>
        ) : planos.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">
            Ainda não existem planos preventivos configurados.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Plano</th>
                <th className="px-4 py-3">Equipamento</th>
                <th className="px-4 py-3">Intervalo</th>
                <th className="px-4 py-3">Próxima data</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {planos.map((plano) => {
                const vencido = plano.ativo && plano.proxima_data <= hoje;
                return (
                  <tr
                    key={plano.id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-medium text-white">
                      {plano.titulo}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {plano.equipamento_codigo} · {plano.equipamento_nome}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      A cada {plano.intervalo_dias} dias
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-200">
                      {plano.proxima_data}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          !plano.ativo
                            ? "border-slate-600 bg-slate-800 text-slate-300"
                            : vencido
                              ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        }`}
                      >
                        {!plano.ativo
                          ? "Inativo"
                          : vencido
                            ? "Devida"
                            : "Agendada"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </LayoutApp>
  );
}
