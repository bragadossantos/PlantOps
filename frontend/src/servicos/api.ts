export const URL_BASE_API =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

const CHAVE_ACCESS = "plantops_access_token";
const CHAVE_REFRESH = "plantops_refresh_token";

export interface RespostaSaude {
  estado: string;
  servico: string;
}

export function obterTokenAcesso(): string | null {
  return localStorage.getItem(CHAVE_ACCESS);
}

export function obterTokenRefresh(): string | null {
  return localStorage.getItem(CHAVE_REFRESH);
}

export function guardarTokens(access: string, refresh: string): void {
  localStorage.setItem(CHAVE_ACCESS, access);
  localStorage.setItem(CHAVE_REFRESH, refresh);
}

export function limparTokens(): void {
  localStorage.removeItem(CHAVE_ACCESS);
  localStorage.removeItem(CHAVE_REFRESH);
}

export async function verificarSaudeApi(): Promise<RespostaSaude> {
  const resposta = await fetch(`${URL_BASE_API}/saude/`);
  if (!resposta.ok) {
    throw new Error(`Falha ao contactar a API (${resposta.status})`);
  }
  return (await resposta.json()) as RespostaSaude;
}

export async function pedidoAutenticado<T>(
  caminho: string,
  opcoes: RequestInit = {},
): Promise<T> {
  const access = obterTokenAcesso();
  const cabecalhos = new Headers(opcoes.headers);
  if (!cabecalhos.has("Content-Type") && opcoes.body) {
    cabecalhos.set("Content-Type", "application/json");
  }
  if (access) {
    cabecalhos.set("Authorization", `Bearer ${access}`);
  }

  let resposta = await fetch(`${URL_BASE_API}${caminho}`, {
    ...opcoes,
    headers: cabecalhos,
  });

  if (resposta.status === 401) {
    const refresh = obterTokenRefresh();
    if (refresh) {
      const respRefresh = await fetch(`${URL_BASE_API}/auth/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (respRefresh.ok) {
        const dadosRefresh = (await respRefresh.json()) as { access: string };
        guardarTokens(dadosRefresh.access, refresh);
        cabecalhos.set("Authorization", `Bearer ${dadosRefresh.access}`);
        resposta = await fetch(`${URL_BASE_API}${caminho}`, {
          ...opcoes,
          headers: cabecalhos,
        });
      } else {
        limparTokens();
      }
    }
  }

  if (!resposta.ok) {
    throw new Error(`Erro na requisição (${resposta.status})`);
  }

  return (await resposta.json()) as T;
}
