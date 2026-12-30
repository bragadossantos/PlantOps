import type { Utilizador } from "../tipos/autenticacao";
import type {
  Anexo,
  DadosConclusaoOrdem,
  DadosNovaOrdem,
  FiltrosOrdens,
  OrdemServico,
} from "../tipos/ordens";
import { pedidoAutenticado } from "./api";

export function listarOrdens(
  filtros: FiltrosOrdens = {},
): Promise<OrdemServico[]> {
  const params = new URLSearchParams();
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.tipo) params.set("tipo", filtros.tipo);
  if (filtros.prioridade) params.set("prioridade", filtros.prioridade);
  if (filtros.search?.trim()) params.set("search", filtros.search.trim());

  const query = params.toString();
  return pedidoAutenticado<OrdemServico[]>(
    query ? `/ordens/?${query}` : "/ordens/",
  );
}

export function obterOrdem(id: string): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/`);
}

export function criarOrdem(dados: DadosNovaOrdem): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>("/ordens/", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function listarTecnicosAtivos(): Promise<Utilizador[]> {
  return pedidoAutenticado<Utilizador[]>("/utilizadores/tecnicos/");
}

export function atribuirOrdem(
  id: string,
  tecnico: number,
  observacao = "",
): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/atribuir/`, {
    method: "POST",
    body: JSON.stringify({ tecnico, observacao }),
  });
}

export function iniciarOrdem(
  id: string,
  observacao = "",
): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/iniciar/`, {
    method: "POST",
    body: JSON.stringify({ observacao }),
  });
}

export function concluirOrdem(
  id: string,
  dados: DadosConclusaoOrdem,
): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/concluir/`, {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function aprovarOrdem(
  id: string,
  observacao = "",
): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/aprovar/`, {
    method: "POST",
    body: JSON.stringify({ observacao }),
  });
}

export function cancelarOrdem(
  id: string,
  observacao = "",
): Promise<OrdemServico> {
  return pedidoAutenticado<OrdemServico>(`/ordens/${id}/cancelar/`, {
    method: "POST",
    body: JSON.stringify({ observacao }),
  });
}

export function enviarAnexoOrdem(
  id: string,
  ficheiro: File,
  tipo = "foto",
): Promise<Anexo> {
  const formData = new FormData();
  formData.append("ficheiro", ficheiro);
  formData.append("tipo", tipo);
  return pedidoAutenticado<Anexo>(`/ordens/${id}/anexos/`, {
    method: "POST",
    body: formData,
  });
}
