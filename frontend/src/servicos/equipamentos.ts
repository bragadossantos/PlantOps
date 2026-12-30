import type {
  Area,
  DadosNovoEquipamento,
  Equipamento,
  FiltrosEquipamentos,
  HistoricoEquipamento,
} from "../tipos/equipamentos";
import { pedidoAutenticado } from "./api";

export function listarAreas(): Promise<Area[]> {
  return pedidoAutenticado<Area[]>("/areas/");
}

export function listarEquipamentos(
  filtros: FiltrosEquipamentos = {},
): Promise<Equipamento[]> {
  const params = new URLSearchParams();
  if (filtros.area) params.set("area", filtros.area);
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.criticidade) params.set("criticidade", filtros.criticidade);
  if (filtros.search?.trim()) params.set("search", filtros.search.trim());

  const query = params.toString();
  return pedidoAutenticado<Equipamento[]>(
    query ? `/equipamentos/?${query}` : "/equipamentos/",
  );
}

export function obterEquipamento(id: number | string): Promise<Equipamento> {
  return pedidoAutenticado<Equipamento>(`/equipamentos/${id}/`);
}

export function obterHistoricoEquipamento(
  id: number | string,
): Promise<HistoricoEquipamento> {
  return pedidoAutenticado<HistoricoEquipamento>(
    `/equipamentos/${id}/historico/`,
  );
}

export function criarEquipamento(
  dados: DadosNovoEquipamento,
): Promise<Equipamento> {
  return pedidoAutenticado<Equipamento>("/equipamentos/", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}
