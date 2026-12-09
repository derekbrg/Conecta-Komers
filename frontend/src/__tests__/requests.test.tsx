import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("../api/client", () => ({
  api: { get: mocks.get },
}));

import { RequestsPage } from "../pages/RequestsPage";

const categoriesResponse = {
  data: {
    count: 1,
    next: null,
    previous: null,
    results: [{ id: "c1", name: "Plomeria", description: "", is_active: true }],
  },
};

function requestResponse(results: unknown[]) {
  return {
    data: { count: results.length, next: null, previous: null, results },
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <RequestsPage />
    </MemoryRouter>,
  );
}

describe("RequestsPage", () => {
  beforeEach(() => {
    mocks.get.mockReset();
  });

  it("muestra las solicitudes cargadas", async () => {
    mocks.get.mockImplementation((url: string) => {
      if (url === "/categories/") return Promise.resolve(categoriesResponse);
      return Promise.resolve(
        requestResponse([
          {
            id: "r1",
            client: "u1",
            client_email: "cliente@example.com",
            category: "c1",
            description: "Fuga de agua",
            address: "Calle 1",
            postal_code: "06000",
            budget: null,
            status: "pending",
            created_at: new Date().toISOString(),
          },
        ]),
      );
    });

    renderPage();
    const title = await screen.findByText("Fuga de agua");
    expect(title).toBeInTheDocument();
    const card = title.closest(".card") as HTMLElement;
    expect(within(card).getByText("Pendiente")).toBeInTheDocument();
  });

  it("muestra el estado vacio", async () => {
    mocks.get.mockImplementation((url: string) => {
      if (url === "/categories/") return Promise.resolve(categoriesResponse);
      return Promise.resolve(requestResponse([]));
    });

    renderPage();
    expect(
      await screen.findByText("Aún no hay solicitudes en tu zona"),
    ).toBeInTheDocument();
  });

  it("muestra el estado de error con reintento", async () => {
    mocks.get.mockImplementation((url: string) => {
      if (url === "/categories/") return Promise.resolve(categoriesResponse);
      return Promise.reject(new Error("boom"));
    });

    renderPage();
    await waitFor(() =>
      expect(
        screen.getByText("No pudimos cargar las solicitudes."),
      ).toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });
});
