import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redireciona utilizador não autenticado para o ecrã de login", async () => {
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "PlantOps" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Entrar" }),
    ).toBeInTheDocument();
  });
});
