import type { RespostaToken, Utilizador } from "../tipos/autenticacao";
import {
  guardarTokens,
  limparTokens,
  pedidoAutenticado,
  URL_BASE_API,
} from "./api";

export async function fazerLogin(
  email: string,
  password: string,
): Promise<Utilizador> {
  const resposta = await fetch(`${URL_BASE_API}/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!resposta.ok) {
    if (resposta.status === 401) {
      throw new Error("Email ou palavra-passe inválidos.");
    }
    throw new Error("Não foi possível iniciar sessão. Tenta novamente.");
  }

  const dados = (await resposta.json()) as RespostaToken;
  guardarTokens(dados.access, dados.refresh);
  return dados.utilizador;
}

export async function obterPerfilAtual(): Promise<Utilizador> {
  return pedidoAutenticado<Utilizador>("/auth/eu/");
}

export function terminarSessao(): void {
  limparTokens();
}
