import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProvedorAutenticacao } from "../autenticacao/ContextoAutenticacao";
import { PaginaEquipamentos } from "./PaginaEquipamentos";

vi.mock("../../servicos/equipamentos", () => ({
  listarAreas: vi.fn().mockResolvedValue([
    {
      id: 1,
      site: 1,
      site_nome: "Unidade Frio Demo",
      nome: "Câmaras Frigoríficas",
      descricao: "",
      total_equipamentos: 1,
    },
  ]),
  listarEquipamentos: vi.fn().mockResolvedValue([
    {
      id: 1,
      area: 1,
      area_nome: "Câmaras Frigoríficas",
      site_id: 1,
      site_nome: "Unidade Frio Demo",
      codigo: "CF-001",
      nome: "Câmara Frigorífica 01",
      tipo: "camara_frigorifica",
      tipo_rotulo: "Câmara frigorífica",
      fabricante: "FrigoTech",
      modelo: "FT-401",
      n_serie: "SN-CF-001",
      criticidade: "A",
      criticidade_rotulo: "Crítico (A)",
      estado: "operacional",
      estado_rotulo: "Operacional",
      data_instalacao: "2023-01-10",
      observacoes: "",
      criado_em: "2026-01-01T00:00:00Z",
      atualizado_em: "2026-01-01T00:00:00Z",
    },
  ]),
  criarEquipamento: vi.fn(),
}));

describe("PaginaEquipamentos", () => {
  it("renderiza a lista de equipamentos vinda da API", async () => {
    render(
      <MemoryRouter>
        <ProvedorAutenticacao>
          <PaginaEquipamentos />
        </ProvedorAutenticacao>
      </MemoryRouter>,
    );

    const tabela = await screen.findByRole("table");
    expect(within(tabela).getByText("Câmara Frigorífica 01")).toBeInTheDocument();
    expect(within(tabela).getByText("CF-001")).toBeInTheDocument();
    expect(within(tabela).getByText("Crítico (A)")).toBeInTheDocument();
  });
});
