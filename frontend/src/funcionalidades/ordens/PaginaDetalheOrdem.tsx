import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import {
  aprovarOrdem,
  atribuirOrdem,
  cancelarOrdem,
  concluirOrdem,
  enviarAnexoOrdem,
  iniciarOrdem,
  listarTecnicosAtivos,
  obterOrdem,
} from "../../servicos/ordens";
import type { Utilizador } from "../../tipos/autenticacao";
import type { OrdemServico } from "../../tipos/ordens";
import { useAutenticacao } from "../autenticacao/ContextoAutenticacao";

interface EstadoRespostaChecklist {
  conforme: boolean | null;
  valor: string;
}

export function PaginaDetalheOrdem() {
  const { id } = useParams();
  const { utilizador } = useAutenticacao();
  const eSupervisorOuAdmin =
    utilizador?.perfil === "supervisor" || utilizador?.perfil === "admin";

  const [ordem, setOrdem] = useState<OrdemServico | null>(null);
  const [tecnicos, setTecnicos] = useState<Utilizador[]>([]);
  const [tecnicoSelecionado, setTecnicoSelecionado] = useState("");
  const [observacao, setObservacao] = useState("");

  // Campos de execução ao concluir
  const [houveParagem, setHouveParagem] = useState(false);
  const [minutosParagem, setMinutosParagem] = useState("0");
  const [causaAvaria, setCausaAvaria] = useState("");
  const [notas, setNotas] = useState("");
  const [respostas, setRespostas] = useState<
    Record<number, EstadoRespostaChecklist>
  >({});
  const [aEnviarFoto, setAEnviarFoto] = useState(false);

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

  function atualizarResposta(
    passoId: number,
    parcial: Partial<EstadoRespostaChecklist>,
  ) {
    setRespostas((atual) => ({
      ...atual,
      [passoId]: {
        conforme: atual[passoId]?.conforme ?? null,
        valor: atual[passoId]?.valor ?? "",
        ...parcial,
      },
    }));
  }

  async function lidarComUploadFoto(evento: ChangeEvent<HTMLInputElement>) {
    const ficheiro = evento.target.files?.[0];
    if (!ficheiro || !ordem) return;
    setAEnviarFoto(true);
    setErro(null);
    try {
      const anexo = await enviarAnexoOrdem(ordem.id, ficheiro, "foto");
      setOrdem((atual) =>
        atual ? { ...atual, anexos: [anexo, ...(atual.anexos ?? [])] } : atual,
      );
      evento.target.value = "";
    } catch {
      setErro("Não foi possível enviar a fotografia.");
    } finally {
      setAEnviarFoto(false);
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
                UUID: <code className="text-slate-300">{ordem.id}</code>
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

          {eTecnicoAtribuido && ordem.estado === "em_execucao" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">
                Execução e Checklist
              </h2>

              {ordem.procedimento_sugerido && (
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                    {ordem.procedimento_sugerido.titulo} (v
                    {ordem.procedimento_sugerido.versao})
                  </p>
                  {ordem.procedimento_sugerido.passos.map((passo) => {
                    const estado = respostas[passo.id] ?? {
                      conforme: null,
                      valor: "",
                    };
                    return (
                      <div
                        key={passo.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm"
                      >
                        <p className="font-medium text-slate-200">
                          {passo.ordem}. {passo.descricao}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          {passo.tipo_resposta !== "foto" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  atualizarResposta(passo.id, {
                                    conforme: true,
                                  })
                                }
                                className={`rounded-lg border px-3 py-1 text-xs ${
                                  estado.conforme === true
                                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
                                    : "border-slate-700 text-slate-400"
                                }`}
                              >
                                Conforme
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  atualizarResposta(passo.id, {
                                    conforme: false,
                                  })
                                }
                                className={`rounded-lg border px-3 py-1 text-xs ${
                                  estado.conforme === false
                                    ? "border-rose-500 bg-rose-500/20 text-rose-200"
                                    : "border-slate-700 text-slate-400"
                                }`}
                              >
                                Não conforme
                              </button>
                            </>
                          )}
                          {passo.tipo_resposta === "valor" && (
                            <input
                              type="text"
                              value={estado.valor}
                              onChange={(e) =>
                                atualizarResposta(passo.id, {
                                  valor: e.target.value,
                                })
                              }
                              placeholder="Valor medido..."
                              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-white"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid gap-4 border-t border-slate-800 pt-4 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={houveParagem}
                    onChange={(e) => setHouveParagem(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Houve paragem do equipamento
                </label>

                {houveParagem && (
                  <div>
                    <label
                      htmlFor="minutos-paragem"
                      className="block text-xs text-slate-400"
                    >
                      Minutos de paragem
                    </label>
                    <input
                      id="minutos-paragem"
                      type="number"
                      min={0}
                      value={minutosParagem}
                      onChange={(e) => setMinutosParagem(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label
                    htmlFor="causa-avaria"
                    className="block text-xs text-slate-400"
                  >
                    Causa da avaria
                  </label>
                  <input
                    id="causa-avaria"
                    type="text"
                    value={causaAvaria}
                    onChange={(e) => setCausaAvaria(e.target.value)}
                    placeholder="Ex.: fuga de refrigerante, rolamento gasto..."
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="notas-execucao"
                    className="block text-xs text-slate-400"
                  >
                    Notas técnicas
                  </label>
                  <textarea
                    id="notas-execucao"
                    rows={2}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ações executadas, peças verificadas..."
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            </section>
          )}

          {ordem.execucao && ordem.estado !== "em_execucao" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-base font-semibold text-white">
                Resumo da execução
              </h2>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-400">Paragem</dt>
                  <dd className="text-white">
                    {ordem.execucao.houve_paragem
                      ? `Sim (${ordem.execucao.minutos_paragem} min)`
                      : "Não"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Causa da avaria</dt>
                  <dd className="text-white">
                    {ordem.execucao.causa_avaria || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Técnico</dt>
                  <dd className="text-white">{ordem.execucao.tecnico_nome}</dd>
                </div>
              </dl>
              {ordem.execucao.notas && (
                <p className="mt-3 text-sm text-slate-300">
                  {ordem.execucao.notas}
                </p>
              )}
              {ordem.execucao.respostas.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-slate-800 pt-4 text-xs">
                  {ordem.execucao.respostas.map((resp) => (
                    <li
                      key={resp.id}
                      className="flex flex-wrap justify-between gap-2 text-slate-300"
                    >
                      <span>
                        {resp.passo_ordem}. {resp.passo_descricao}
                      </span>
                      <span className="font-medium text-white">
                        {resp.conforme === true
                          ? "Conforme"
                          : resp.conforme === false
                            ? "Não conforme"
                            : "—"}
                        {resp.valor ? ` · ${resp.valor}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">
                Fotos e anexos ({ordem.anexos?.length ?? 0})
              </h2>
              {eTecnicoAtribuido && (
                <label className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800">
                  {aEnviarFoto ? "A enviar..." : "+ Enviar foto"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={aEnviarFoto}
                    onChange={(e) => void lidarComUploadFoto(e)}
                  />
                </label>
              )}
            </div>
            {(ordem.anexos?.length ?? 0) === 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                Sem fotografias anexadas.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {ordem.anexos?.map((anexo) => (
                  <a
                    key={anexo.id}
                    href={anexo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-emerald-300 hover:underline"
                  >
                    Foto #{anexo.id} · {anexo.enviado_por_nome}
                  </a>
                ))}
              </div>
            )}
          </section>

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
                    void executarAcao(() =>
                      concluirOrdem(ordem.id, {
                        observacao,
                        houve_paragem: houveParagem,
                        minutos_paragem: houveParagem
                          ? Number(minutosParagem) || 0
                          : 0,
                        causa_avaria: causaAvaria,
                        notas,
                        respostas: Object.entries(respostas).map(
                          ([passoId, item]) => ({
                            passo: Number(passoId),
                            conforme: item.conforme,
                            valor: item.valor,
                          }),
                        ),
                      }),
                    )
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
