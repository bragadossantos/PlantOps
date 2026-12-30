import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import {
  aprovarOrdem,
  atribuirOrdem,
  cancelarOrdem,
  concluirOrdem,
  iniciarOrdem,
  listarTecnicosAtivos,
  obterOrdem,
} from "../../servicos/ordens";
import type { Utilizador } from "../../tipos/autenticacao";
import type { OrdemServico } from "../../tipos/ordens";
import { useAutenticacao } from "../autenticacao/ContextoAutenticacao";

export function PaginaDetalheOrdem() {
  const { id } = useParams();
  const { utilizador } = useAutenticacao();
  const eSupervisorOuAdmin =
    utilizador?.perfil === "supervisor" || utilizador?.perfil === "admin";

  const [ordem, setOrdem] = useState<OrdemServico | null>(null);
  const [tecnicos, setTecnicos] = useState<Utilizador[]>([]);
  const [tecnicoSelecionado, setTecnicoSelecionado] = useState("");
  const [observacao, setObservacao] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!id) return;
    setCarregando(true);
    setErro(null);
    try {
      const dados = await obterOrdem(id);
      setOrdem(dados);
    } catch {
      setErro("Não foi possível carregar a ordem de serviço.");
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    if (!eSupervisorOuAdmin) return;
    void listarTecnicosAtivos()
      .then((lista) => {
        setTecnicos(lista);
        if (lista.length > 0 && !tecnicoSelecionado) {
          setTecnicoSelecionado(String(lista[0].id));
        }
      })
      .catch(() => {
        // Ignorado silenciosamente
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eSupervisorOuAdmin]);

  async function executarAcao(acao: () => Promise<OrdemServico>) {
    setErro(null);
    try {
      const atualizada = await acao();
      setOrdem(atualizada);
      setObservacao("");
    } catch {
      setErro("Não foi possível executar esta transição de estado.");
    }
  }

  const eTecnicoAtribuido =
    Boolean(utilizador && ordem) && ordem?.atribuida_a === utilizador?.id;

  return (
    <LayoutApp>
      <div className="mb-4">
        <Link
          to="/ordens"
          className="text-sm text-emerald-300 hover:underline"
        >
          ← Voltar às ordens
        </Link>
      </div>

      {carregando ? (
        <p className="text-sm text-slate-400">A carregar ordem...</p>
      ) : !ordem ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          {erro ?? "Ordem não encontrada."}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-emerald-300">
                  OS-{ordem.id.slice(0, 8)}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                  {ordem.equipamento_codigo} — {ordem.equipamento_nome}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  {ordem.area_nome} · {ordem.tipo_rotulo} · Prioridade{" "}
                  {ordem.prioridade_rotulo}
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                {ordem.estado_rotulo}
              </span>
            </div>

            <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">
              {ordem.descricao}
            </p>

            <div className="mt-4 grid gap-3 text-xs text-slate-400 sm:grid-cols-3">
              <p>
                Criada por:{" "}
                <strong className="text-slate-200">
                  {ordem.criada_por_nome}
                </strong>
              </p>
              <p>
                Técnico atribuído:{" "}
                <strong className="text-slate-200">
                  {ordem.atribuida_a_nome ?? "Por atribuir"}
                </strong>
              </p>
              <p>
                UUID:{" "}
                <code className="text-slate-300">{ordem.id}</code>
              </p>
            </div>
          </section>

          {erro && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
            >
              {erro}
            </div>
          )}

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-base font-semibold text-white">Ações</h2>
            <input
              type="text"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Observação opcional para o histórico..."
              className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {eSupervisorOuAdmin && ordem.estado === "aberta" && (
                <>
                  <select
                    aria-label="Selecionar técnico"
                    value={tecnicoSelecionado}
                    onChange={(e) => setTecnicoSelecionado(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    {tecnicos.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nome}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!tecnicoSelecionado}
                    onClick={() =>
                      void executarAcao(() =>
                        atribuirOrdem(
                          ordem.id,
                          Number(tecnicoSelecionado),
                          observacao,
                        ),
                      )
                    }
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                  >
                    Atribuir técnico
                  </button>
                </>
              )}

              {eTecnicoAtribuido && ordem.estado === "atribuida" && (
                <button
                  type="button"
                  onClick={() =>
                    void executarAcao(() => iniciarOrdem(ordem.id, observacao))
                  }
                  className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Iniciar execução
                </button>
              )}

              {eTecnicoAtribuido && ordem.estado === "em_execucao" && (
                <button
                  type="button"
                  onClick={() =>
                    void executarAcao(() => concluirOrdem(ordem.id, observacao))
                  }
                  className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400"
                >
                  Concluir ordem
                </button>
              )}

              {eSupervisorOuAdmin && ordem.estado === "concluida" && (
                <button
                  type="button"
                  onClick={() =>
                    void executarAcao(() => aprovarOrdem(ordem.id, observacao))
                  }
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Aprovar fecho
                </button>
              )}

              {eSupervisorOuAdmin &&
                ["aberta", "atribuida", "em_execucao"].includes(
                  ordem.estado,
                ) && (
                  <button
                    type="button"
                    onClick={() =>
                      void executarAcao(() =>
                        cancelarOrdem(ordem.id, observacao),
                      )
                    }
                    className="rounded-lg border border-rose-500/50 px-4 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
                  >
                    Cancelar ordem
                  </button>
                )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-base font-semibold text-white">
              Histórico de estados
            </h2>
            <ol className="mt-4 space-y-3">
              {ordem.historico_estados.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-white">
                      {item.estado_anterior || "(criação)"} → {item.estado_novo}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.alterado_por_nome} ·{" "}
                      {new Date(item.alterado_em).toLocaleString("pt-PT")}
                    </span>
                  </div>
                  {item.observacao && (
                    <p className="mt-1 text-xs text-slate-300">
                      {item.observacao}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </LayoutApp>
  );
}
