import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProvedorAutenticacao } from "../autenticacao/ContextoAutenticacao";
import { PaginaOrdens } from "./PaginaOrdens";

vi.mock("../../servicos/ordens", () => ({
  listarOrdens: vi.fn().mockResolvedValue([
    {
      id: "11111111-2222-3333-4444-555555555555",
      equipamento: 1,
      equipamento_codigo: "CF-001",
      equipamento_nome: "Câmara Frigorífica 01",
      area_nome: "Câmaras Frigoríficas",
      tipo: "corretiva",
      tipo_rotulo: "Corretiva",
      prioridade: "alta",
      prioridade_rotulo: "Alta",
      estado: "aberta",
      estado_rotulo: "Aberta",
      descricao: "Alarme de temperatura",
      criada_por: 1,
      criada_por_nome: "Marta Silva",
      atribuida_a: null,
      atribuida_a_nome: null,
      criada_em: "2026-12-30T10:00:00Z",
      atualizada_em: "2026-12-30T10:00:00Z",
      prazo: null,
      concluida_em: null,
      aprovada_em: null,
      historico_estados: [],
    },
  ]),
  criarOrdem: vi.fn(),
}));

describe("PaginaOrdens", () => {
  it("renderiza a tabela de ordens de serviço", async () => {
    render(
      <MemoryRouter>
        <ProvedorAutenticacao>
          <PaginaOrdens />
        </ProvedorAutenticacao>
      </MemoryRouter>,
    );

    const tabela = await screen.findByRole("table");
    expect(within(tabela).getByText("OS-11111111")).toBeInTheDocument();
    expect(within(tabela).getByText("Alarme de temperatura")).toBeInTheDocument();
    expect(within(tabela).getByText("Aberta")).toBeInTheDocument();
  });
});
