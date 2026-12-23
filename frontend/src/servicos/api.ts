const URL_BASE_API =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export interface RespostaSaude {
  estado: string;
  servico: string;
}

export async function verificarSaudeApi(): Promise<RespostaSaude> {
  const resposta = await fetch(`${URL_BASE_API}/saude/`);
  if (!resposta.ok) {
    throw new Error(`Falha ao contactar a API (${resposta.status})`);
  }
  return (await resposta.json()) as RespostaSaude;
}
