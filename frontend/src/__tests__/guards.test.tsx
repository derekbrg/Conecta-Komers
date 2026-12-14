import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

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

import { ProtectedRoute } from "../components/ProtectedRoute";

const baseUser = {
  id: "u1",
  email: "ana@example.com",
  telefono: null,
  rol: "cliente",
  estado: "activo",
  first_name: "",
  last_name: "",
};

function renderGuarded() {
  return render(
    <MemoryRouter initialEntries={["/requests"]}>
      <Routes>
        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <p>Zona protegida</p>
            </ProtectedRoute>
          }
        />
        <Route path="/onboarding" element={<p>Destino onboarding</p>} />
        <Route path="/login" element={<p>Destino login</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute onboarding gate", () => {
  beforeEach(() => {
    mocks.user = null;
  });

  it("redirige a onboarding si el perfil esta incompleto", async () => {
    mocks.user = { ...baseUser, onboarding_completed_at: null };
    renderGuarded();
    expect(await screen.findByText("Destino onboarding")).toBeInTheDocument();
    expect(screen.queryByText("Zona protegida")).not.toBeInTheDocument();
  });

  it("deja pasar si el perfil esta completado", async () => {
    mocks.user = {
      ...baseUser,
      onboarding_completed_at: "2026-12-14T00:00:00Z",
    };
    renderGuarded();
    expect(await screen.findByText("Zona protegida")).toBeInTheDocument();
  });

  it("redirige a login si no hay sesion", async () => {
    mocks.user = null;
    renderGuarded();
    expect(await screen.findByText("Destino login")).toBeInTheDocument();
  });
});
