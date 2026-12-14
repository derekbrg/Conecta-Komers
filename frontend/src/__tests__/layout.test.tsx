import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: null as any,
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: mocks.user,
    loading: false,
    busyLabel: null,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    register: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    refreshUser: vi.fn(),
  }),
}));

import { Layout } from "../components/Layout";

const worker = {
  id: "u1",
  email: "worker@example.com",
  telefono: "+525555555555",
  rol: "trabajador",
  estado: "activo",
  first_name: "Luis",
  last_name: "Pérez",
  onboarding_completed_at: "2026-12-14T00:00:00Z",
};

describe("Layout role badge", () => {
  it("muestra el rol de forma permanente si el perfil esta completo", () => {
    mocks.user = worker;
    render(
      <MemoryRouter>
        <Layout>
          <p>Contenido</p>
        </Layout>
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Trabajador").length).toBeGreaterThan(0);
    // El toggle de tema ya no vive en el header del sistema (solo en la landing)
    expect(screen.queryByLabelText(/activar modo/i)).not.toBeInTheDocument();
  });

  it("en la landing sin sesion el toggle de tema si esta en el header", () => {
    mocks.user = null;
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Layout>
          <p>Contenido</p>
        </Layout>
      </MemoryRouter>,
    );
    expect(screen.getByLabelText(/activar modo/i)).toBeInTheDocument();
  });

  it("muestra Perfil incompleto si el onboarding no esta completado", () => {
    mocks.user = { ...worker, onboarding_completed_at: null };
    render(
      <MemoryRouter>
        <Layout>
          <p>Contenido</p>
        </Layout>
      </MemoryRouter>,
    );
    expect(
      screen.getAllByText("Perfil incompleto").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("Trabajador")).not.toBeInTheDocument();
  });
});
