import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProvedorAutenticacao } from "./ContextoAutenticacao";
import { PaginaLogin } from "./PaginaLogin";

vi.mock("../../servicos/autenticacao", () => ({
  fazerLogin: vi.fn(),
  obterPerfilAtual: vi.fn(),
  terminarSessao: vi.fn(),
}));

import { fazerLogin } from "../../servicos/autenticacao";

describe("PaginaLogin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("apresenta o formulário de autenticação e mostra erro em credenciais inválidas", async () => {
    vi.mocked(fazerLogin).mockRejectedValueOnce(
      new Error("Email ou palavra-passe inválidos."),
    );

    render(
      <MemoryRouter>
        <ProvedorAutenticacao>
          <PaginaLogin />
        </ProvedorAutenticacao>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "errado@plantops.local" },
    });
    fireEvent.change(screen.getByLabelText("Palavra-passe"), {
      target: { value: "12345678" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Email ou palavra-passe inválidos.",
      );
    });
  });
});
