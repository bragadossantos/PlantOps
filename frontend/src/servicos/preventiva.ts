import type {
  DadosNovoPlano,
  PlanoPreventivo,
  ResultadoGeracaoPreventivas,
} from "../tipos/preventiva";
import { pedidoAutenticado } from "./api";

export function listarPlanosPreventivos(): Promise<PlanoPreventivo[]> {
  return pedidoAutenticado<PlanoPreventivo[]>("/planos/");
}

export function criarPlanoPreventivo(
  dados: DadosNovoPlano,
): Promise<PlanoPreventivo> {
  return pedidoAutenticado<PlanoPreventivo>("/planos/", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function gerarPreventivasDevidas(): Promise<ResultadoGeracaoPreventivas> {
  return pedidoAutenticado<ResultadoGeracaoPreventivas>("/planos/gerar/", {
    method: "POST",
  });
}
