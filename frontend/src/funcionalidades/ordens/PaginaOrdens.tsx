import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import { listarEquipamentos } from "../../servicos/equipamentos";
import { criarOrdem, listarOrdens } from "../../servicos/ordens";
import type { Equipamento } from "../../tipos/equipamentos";
import type {
  EstadoOrdem,
  OrdemServico,
  PrioridadeOrdem,
  TipoOrdem,
} from "../../tipos/ordens";
import { useAutenticacao } from "../autenticacao/ContextoAutenticacao";

const CLASSES_ESTADO: Record<EstadoOrdem, string> = {
  aberta: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  atribuida: "border-indigo-500/40 bg-indigo-500/10 text-indigo-300",
  em_execucao: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  concluida: "border-teal-500/40 bg-teal-500/10 text-teal-300",
  aprovada: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  cancelada: "border-rose-500/40 bg-rose-500/10 text-rose-300",
};

const CLASSES_PRIORIDADE: Record<PrioridadeOrdem, string> = {
  baixa: "text-slate-300",
  media: "text-sky-300",
  alta: "text-amber-300",
  urgente: "text-rose-300 font-semibold",
};

export function PaginaOrdens() {
  const { utilizador } = useAutenticacao();
  const podeCriar =
    utilizador?.perfil === "supervisor" || utilizador?.perfil === "admin";

  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroPrioridade, setFiltroPrioridade] = useState("");

  const [mostrarForm, setMostrarForm] = useState(false);
  const [equipamentoId, setEquipamentoId] = useState("");
  const [tipo, setTipo] = useState<TipoOrdem>("corretiva");
  const [prioridade, setPrioridade] = useState<PrioridadeOrdem>("media");
  const [descricao, setDescricao] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarOrdens({
        estado: filtroEstado,
        tipo: filtroTipo,
        prioridade: filtroPrioridade,
        search: pesquisa,
      });
      setOrdens(lista);
    } catch {
      setErro("Não foi possível carregar as ordens de serviço.");
    } finally {
      setCarregando(false);
    }
  }, [filtroEstado, filtroTipo, filtroPrioridade, pesquisa]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    if (!podeCriar) return;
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
  }, [podeCriar]);

  async function lidarComCriacao(evento: FormEvent) {
    evento.preventDefault();
    if (!equipamentoId) return;
    setAGuardar(true);
    setErro(null);
    try {
      await criarOrdem({
        equipamento: Number(equipamentoId),
        tipo,
        prioridade,
        descricao: descricao.trim(),
      });
      setDescricao("");
      setMostrarForm(false);
      await carregar();
    } catch {
      setErro("Não foi possível criar a ordem de serviço.");
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <LayoutApp>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Ordens de Serviço
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {utilizador?.perfil === "tecnico"
              ? "Lista das ordens atribuídas a ti."
              : "Acompanhamento completo de corretivas e preventivas."}
          </p>
        </div>

        {podeCriar && (
          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {mostrarForm ? "Cancelar" : "+ Nova ordem"}
          </button>
        )}
      </div>

      {mostrarForm && podeCriar && (
        <form
          onSubmit={lidarComCriacao}
          className="mt-6 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:grid-cols-3"
        >
          <div>
            <label
              htmlFor="os-eq"
              className="block text-xs font-medium text-slate-300"
            >
              Equipamento
            </label>
            <select
              id="os-eq"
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
              htmlFor="os-tipo"
              className="block text-xs font-medium text-slate-300"
            >
              Tipo
            </label>
            <select
              id="os-tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoOrdem)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="corretiva">Corretiva</option>
              <option value="preventiva">Preventiva</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="os-prioridade"
              className="block text-xs font-medium text-slate-300"
            >
              Prioridade
            </label>
            <select
              id="os-prioridade"
              value={prioridade}
              onChange={(e) => setPrioridade(e.target.value as PrioridadeOrdem)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
              <option value="urgente">Urgente</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="os-descricao"
              className="block text-xs font-medium text-slate-300"
            >
              Descrição
            </label>
            <textarea
              id="os-descricao"
              required
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreve o problema ou intervenção necessária..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={aGuardar}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {aGuardar ? "A criar..." : "Criar ordem"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          aria-label="Pesquisar ordens"
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
          placeholder="Pesquisar equipamento ou descrição..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500"
        />
        <select
          aria-label="Filtrar por estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todos os estados</option>
          <option value="aberta">Aberta</option>
          <option value="atribuida">Atribuída</option>
          <option value="em_execucao">Em execução</option>
          <option value="concluida">Concluída</option>
          <option value="aprovada">Aprovada</option>
          <option value="cancelada">Cancelada</option>
        </select>
        <select
          aria-label="Filtrar por tipo"
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todos os tipos</option>
          <option value="corretiva">Corretiva</option>
          <option value="preventiva">Preventiva</option>
        </select>
        <select
          aria-label="Filtrar por prioridade"
          value={filtroPrioridade}
          onChange={(e) => setFiltroPrioridade(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todas as prioridades</option>
          <option value="baixa">Baixa</option>
          <option value="media">Média</option>
          <option value="alta">Alta</option>
          <option value="urgente">Urgente</option>
        </select>
      </div>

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
          <p className="p-6 text-sm text-slate-400">A carregar ordens...</p>
        ) : ordens.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">
            Nenhuma ordem de serviço encontrada.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Ordem</th>
                <th className="px-4 py-3">Equipamento</th>
                <th className="px-4 py-3">Prioridade</th>
                <th className="px-4 py-3">Técnico</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {ordens.map((ordem) => (
                <tr key={ordem.id} className="transition hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <Link
                      to={`/ordens/${ordem.id}`}
                      className="font-mono text-xs font-semibold text-emerald-300 hover:underline"
                    >
                      OS-{ordem.id.slice(0, 8)}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                      {ordem.descricao}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">
                      {ordem.equipamento_codigo} · {ordem.equipamento_nome}
                    </p>
                    <p className="text-xs text-slate-400">
                      {ordem.tipo_rotulo} · {ordem.area_nome}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs ${CLASSES_PRIORIDADE[ordem.prioridade]}`}
                    >
                      {ordem.prioridade_rotulo}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {ordem.atribuida_a_nome ?? "Não atribuída"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${CLASSES_ESTADO[ordem.estado]}`}
                    >
                      {ordem.estado_rotulo}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </LayoutApp>
  );
}
