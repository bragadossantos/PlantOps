import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProvedorAutenticacao } from "../autenticacao/ContextoAutenticacao";
import { PaginaPreventivas } from "./PaginaPreventivas";

vi.mock("../../servicos/preventiva", () => ({
  listarPlanosPreventivos: vi.fn().mockResolvedValue([
    {
      id: 1,
      equipamento: 1,
      equipamento_codigo: "CP-001",
      equipamento_nome: "Compressor 01",
      area_nome: "Sala de Máquinas",
      procedimento: null,
      procedimento_titulo: null,
      titulo: "Revisão mensal",
      intervalo_dias: 30,
      proxima_data: "2027-01-15",
      ativo: true,
      criado_em: "2026-12-30T10:00:00Z",
      atualizado_em: "2026-12-30T10:00:00Z",
    },
  ]),
  criarPlanoPreventivo: vi.fn(),
  gerarPreventivasDevidas: vi.fn(),
}));

describe("PaginaPreventivas", () => {
  it("renderiza a tabela de planos preventivos", async () => {
    render(
      <MemoryRouter>
        <ProvedorAutenticacao>
          <PaginaPreventivas />
        </ProvedorAutenticacao>
      </MemoryRouter>,
    );

    const tabela = await screen.findByRole("table");
    expect(within(tabela).getByText("Revisão mensal")).toBeInTheDocument();
    expect(within(tabela).getByText("A cada 30 dias")).toBeInTheDocument();
  });
});
