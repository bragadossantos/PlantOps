import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { LayoutApp } from "../../componentes/LayoutApp";
import {
  criarEquipamento,
  listarAreas,
  listarEquipamentos,
} from "../../servicos/equipamentos";
import type {
  Area,
  CriticidadeEquipamento,
  Equipamento,
  EstadoEquipamento,
  TipoEquipamento,
} from "../../tipos/equipamentos";
import { useAutenticacao } from "../autenticacao/ContextoAutenticacao";

const CLASSES_CRITICIDADE: Record<CriticidadeEquipamento, string> = {
  A: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  C: "border-sky-500/40 bg-sky-500/10 text-sky-300",
};

const CLASSES_ESTADO: Record<EstadoEquipamento, string> = {
  operacional: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  em_manutencao: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  avariado: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  inativo: "border-slate-600 bg-slate-800/80 text-slate-300",
};

export function PaginaEquipamentos() {
  const { utilizador } = useAutenticacao();
  const eAdmin = utilizador?.perfil === "admin";

  const [areas, setAreas] = useState<Area[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [pesquisa, setPesquisa] = useState("");
  const [filtroArea, setFiltroArea] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroCriticidade, setFiltroCriticidade] = useState("");

  const [mostrarForm, setMostrarForm] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [areaId, setAreaId] = useState("");
  const [tipo, setTipo] = useState<TipoEquipamento>("camara_frigorifica");
  const [criticidade, setCriticidade] = useState<CriticidadeEquipamento>("B");
  const [fabricante, setFabricante] = useState("");
  const [modelo, setModelo] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  const carregarEquipamentos = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarEquipamentos({
        area: filtroArea,
        estado: filtroEstado,
        criticidade: filtroCriticidade,
        search: pesquisa,
      });
      setEquipamentos(lista);
    } catch {
      setErro("Não foi possível carregar os equipamentos.");
    } finally {
      setCarregando(false);
    }
  }, [filtroArea, filtroEstado, filtroCriticidade, pesquisa]);

  useEffect(() => {
    void listarAreas()
      .then((lista) => {
        setAreas(lista);
        if (lista.length > 0 && !areaId) {
          setAreaId(String(lista[0].id));
        }
      })
      .catch(() => {
        // Ignorado silenciosamente; erro principal aparece na lista
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void carregarEquipamentos();
  }, [carregarEquipamentos]);

  async function lidarComCriacao(evento: FormEvent) {
    evento.preventDefault();
    if (!areaId) return;
    setAGuardar(true);
    setErro(null);
    try {
      await criarEquipamento({
        area: Number(areaId),
        codigo: codigo.trim().toUpperCase(),
        nome: nome.trim(),
        tipo,
        criticidade,
        estado: "operacional",
        fabricante: fabricante.trim(),
        modelo: modelo.trim(),
        n_serie: "",
        data_instalacao: null,
        observacoes: "",
      });
      setCodigo("");
      setNome("");
      setFabricante("");
      setModelo("");
      setMostrarForm(false);
      await carregarEquipamentos();
    } catch {
      setErro("Erro ao criar equipamento. Verifica se o código já existe.");
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <LayoutApp>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Equipamentos
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Catálogo industrial organizado por site, área, criticidade e estado.
          </p>
        </div>

        {eAdmin && (
          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {mostrarForm ? "Cancelar" : "+ Novo equipamento"}
          </button>
        )}
      </div>

      {mostrarForm && eAdmin && (
        <form
          onSubmit={lidarComCriacao}
          className="mt-6 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label
              htmlFor="eq-codigo"
              className="block text-xs font-medium text-slate-300"
            >
              Código
            </label>
            <input
              id="eq-codigo"
              required
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="CF-010"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="eq-nome"
              className="block text-xs font-medium text-slate-300"
            >
              Nome
            </label>
            <input
              id="eq-nome"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Câmara Frigorífica 10"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="eq-area"
              className="block text-xs font-medium text-slate-300"
            >
              Área
            </label>
            <select
              id="eq-area"
              required
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.site_nome} — {a.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="eq-tipo"
              className="block text-xs font-medium text-slate-300"
            >
              Tipo
            </label>
            <select
              id="eq-tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoEquipamento)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="camara_frigorifica">Câmara frigorífica</option>
              <option value="compressor">Compressor</option>
              <option value="evaporador">Evaporador</option>
              <option value="condensador">Condensador</option>
              <option value="gerador">Gerador</option>
              <option value="quadro_eletrico">Quadro elétrico</option>
              <option value="bomba">Bomba</option>
              <option value="outro">Outro</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="eq-criticidade"
              className="block text-xs font-medium text-slate-300"
            >
              Criticidade
            </label>
            <select
              id="eq-criticidade"
              value={criticidade}
              onChange={(e) =>
                setCriticidade(e.target.value as CriticidadeEquipamento)
              }
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="A">Crítico (A)</option>
              <option value="B">Importante (B)</option>
              <option value="C">Standard (C)</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="eq-fabricante"
              className="block text-xs font-medium text-slate-300"
            >
              Fabricante
            </label>
            <input
              id="eq-fabricante"
              value={fabricante}
              onChange={(e) => setFabricante(e.target.value)}
              placeholder="FrigoTech"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-3">
            <input
              aria-label="Modelo"
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              placeholder="Modelo (opcional)"
              className="w-56 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              disabled={aGuardar}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {aGuardar ? "A guardar..." : "Guardar equipamento"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          aria-label="Pesquisar equipamentos"
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
          placeholder="Pesquisar código, nome, série..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
        />
        <select
          aria-label="Filtrar por área"
          value={filtroArea}
          onChange={(e) => setFiltroArea(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todas as áreas</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todos os estados</option>
          <option value="operacional">Operacional</option>
          <option value="em_manutencao">Em manutenção</option>
          <option value="avariado">Avariado</option>
          <option value="inativo">Inativo</option>
        </select>
        <select
          aria-label="Filtrar por criticidade"
          value={filtroCriticidade}
          onChange={(e) => setFiltroCriticidade(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="">Todas as criticidades</option>
          <option value="A">Crítico (A)</option>
          <option value="B">Importante (B)</option>
          <option value="C">Standard (C)</option>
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
          <p className="p-6 text-sm text-slate-400">
            A carregar equipamentos...
          </p>
        ) : equipamentos.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">
            Nenhum equipamento encontrado com os filtros selecionados.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Equipamento</th>
                <th className="px-4 py-3">Área</th>
                <th className="px-4 py-3">Criticidade</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {equipamentos.map((eq) => (
                <tr key={eq.id} className="transition hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-300">
                    <Link
                      to={`/equipamentos/${eq.id}`}
                      className="hover:underline"
                    >
                      {eq.codigo}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/equipamentos/${eq.id}`}
                      className="font-medium text-white hover:text-emerald-300"
                    >
                      {eq.nome}
                    </Link>
                    <p className="text-xs text-slate-400">
                      {eq.tipo_rotulo}
                      {eq.fabricante ? ` · ${eq.fabricante}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{eq.area_nome}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${CLASSES_CRITICIDADE[eq.criticidade]}`}
                    >
                      {eq.criticidade_rotulo}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${CLASSES_ESTADO[eq.estado]}`}
                    >
                      {eq.estado_rotulo}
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
