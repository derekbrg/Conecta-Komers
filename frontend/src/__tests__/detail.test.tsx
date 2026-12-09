import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock("../api/client", () => ({ api: { get: mocks.get, post: mocks.post } }));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "cliente@example.com", rol: "cliente" },
    loading: false,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

import { RequestDetailPage } from "../pages/RequestDetailPage";

const request = {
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
};

const bid = {
  id: "b1",
  request: "r1",
  worker: "w1",
  worker_email: "worker@example.com",
  price: "1200.00",
  offer_description: "Incluye material",
  status: "pending",
  created_at: new Date().toISOString(),
};

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={["/requests/r1"]}>
      <Routes>
        <Route path="/requests/:id" element={<RequestDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function mockApi(bids: unknown[]) {
  mocks.get.mockImplementation((url: string) => {
    if (url === "/requests/r1/") return Promise.resolve({ data: request });
    if (url === "/bids/")
      return Promise.resolve({ data: { count: bids.length, results: bids } });
    if (url === "/services/")
      return Promise.resolve({ data: { count: 0, results: [] } });
    if (url === "/ratings/")
      return Promise.resolve({ data: { count: 0, results: [] } });
    return Promise.reject(new Error(url));
  });
}

describe("RequestDetailPage", () => {
  beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
  });

  it("muestra la etapa inicial sin postulaciones", async () => {
    mockApi([]);
    renderDetail();
    expect(await screen.findByText("Solicitud publicada")).toBeInTheDocument();
    expect(screen.getByText("Etapa 1: Publicada")).toBeInTheDocument();
    expect(screen.getByText("Aún no hay postulaciones.")).toBeInTheDocument();
  });

  it("muestra la etapa de propuestas y la accion de aceptar", async () => {
    mockApi([bid]);
    renderDetail();
    expect(await screen.findByText("1 propuesta")).toBeInTheDocument();
    expect(screen.getByText("Etapa 2: Propuestas")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Aceptar y asignar" }),
    ).toBeInTheDocument();
  });
});
