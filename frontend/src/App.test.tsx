import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renderiza o título principal do PlantOps", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "PlantOps" }),
    ).toBeInTheDocument();
  });
});
