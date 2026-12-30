import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import { obterHistoricoEquipamento } from "../../servicos/equipamentos";
import type { HistoricoEquipamento } from "../../tipos/equipamentos";

export function PaginaDetalheEquipamento() {
  const { id } = useParams();
  const [dados, setDados] = useState<HistoricoEquipamento | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setCarregando(true);
    setErro(null);
    void obterHistoricoEquipamento(id)
      .then(setDados)
      .catch(() => setErro("Não foi possível carregar a ficha do equipamento."))
      .finally(() => setCarregando(false));
  }, [id]);

  return (
    <LayoutApp>
      <div className="mb-4">
        <Link
          to="/equipamentos"
          className="text-sm text-emerald-300 hover:underline"
        >
          ← Voltar aos equipamentos
        </Link>
      </div>

      {carregando ? (
        <p className="text-sm text-slate-400">A carregar ficha...</p>
      ) : erro || !dados ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          {erro ?? "Equipamento não encontrado."}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-emerald-300">
                  {dados.equipamento.codigo}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                  {dados.equipamento.nome}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  {dados.equipamento.site_nome} → {dados.equipamento.area_nome}
                </p>
              </div>
              <div className="flex gap-2">
                <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-200">
                  {dados.equipamento.criticidade_rotulo}
                </span>
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                  {dados.equipamento.estado_rotulo}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-slate-800 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-400">Tipo</dt>
                <dd className="mt-1 text-sm font-medium text-white">
                  {dados.equipamento.tipo_rotulo}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Fabricante</dt>
                <dd className="mt-1 text-sm font-medium text-white">
                  {dados.equipamento.fabricante || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Modelo</dt>
                <dd className="mt-1 text-sm font-medium text-white">
                  {dados.equipamento.modelo || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">N.º de série</dt>
                <dd className="mt-1 font-mono text-sm text-white">
                  {dados.equipamento.n_serie || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Data de instalação</dt>
                <dd className="mt-1 text-sm font-medium text-white">
                  {dados.equipamento.data_instalacao || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-xs text-slate-400">Observações</dt>
                <dd className="mt-1 text-sm text-slate-200">
                  {dados.equipamento.observacoes || "Sem observações."}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Histórico de manutenção
              </h2>
              <span className="text-xs text-slate-400">
                Paragem acumulada: {dados.total_paragem_minutos} min
              </span>
            </div>
            {dados.ordens.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                Ainda não existem ordens de serviço registadas para este
                equipamento.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {dados.ordens.map((ordem) => {
                  const idOrdem = String(ordem.id);
                  return (
                    <li
                      key={idOrdem}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    >
                      <div>
                        <Link
                          to={`/ordens/${idOrdem}`}
                          className="font-mono text-xs font-semibold text-emerald-300 hover:underline"
                        >
                          OS-{idOrdem.slice(0, 8)}
                        </Link>
                        <p className="text-xs text-slate-300">
                          {String(ordem.descricao)}
                        </p>
                      </div>
                      <span className="rounded-full border border-slate-700 px-2.5 py-0.5 text-xs text-slate-200">
                        {String(ordem.estado_rotulo ?? ordem.estado)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </LayoutApp>
  );
}
