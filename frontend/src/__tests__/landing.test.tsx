import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("../api/client", () => ({ api: { get: mocks.get } }));

import { LandingPage } from "../pages/LandingPage";

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

describe("LandingPage", () => {
  beforeEach(() => {
    mocks.get.mockReset();
    localStorage.clear();
  });

  it("muestra el hero y los CTAs por rol", () => {
    mocks.get.mockRejectedValue(new Error("sin sesion"));
    renderLanding();
    expect(
      screen.getByText(/El profesional adecuado/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Publicar una solicitud" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Soy profesional" }),
    ).toBeInTheDocument();
  });

  it("usa las categorias de la API cuando hay sesion", async () => {
    localStorage.setItem("konkom.access", "test");
    mocks.get.mockResolvedValue({
      data: {
        count: 1,
        results: [{ id: "1", name: "Techos", description: "", is_active: true }],
      },
    });
    renderLanding();
    expect((await screen.findAllByText("Techos")).length).toBeGreaterThan(0);
  });

  it("mantiene categorias de respaldo si la API falla", () => {
    mocks.get.mockRejectedValue(new Error("boom"));
    renderLanding();
    expect(screen.getAllByText("Albañilería").length).toBeGreaterThan(0);
  });
});
