import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const pendingUser = {
  id: "u1",
  email: "ana@example.com",
  telefono: null,
  rol: "cliente",
  estado: "activo",
  first_name: "",
  last_name: "",
  onboarding_completed_at: null,
};

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  refreshUser: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../api/client", () => ({
  api: { post: mocks.post },
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: pendingUser,
    loading: false,
    busyLabel: null,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    register: vi.fn(),
    logout: mocks.logout,
    refreshUser: mocks.refreshUser,
  }),
}));

import { OnboardingPage } from "../pages/OnboardingPage";

describe("OnboardingPage", () => {
  beforeEach(() => {
    mocks.post.mockReset();
    mocks.logout.mockReset();
    mocks.logout.mockResolvedValue(undefined);
    mocks.refreshUser.mockReset();
    mocks.refreshUser.mockResolvedValue({
      ...pendingUser,
      rol: "trabajador",
      onboarding_completed_at: "2026-12-14T00:00:00Z",
    });
  });

  it("muestra el loader de marca al confirmar y entra al sistema", async () => {
    let resolvePost: (value: { data: unknown }) => void = () => {};
    let calls = 0;
    mocks.post.mockImplementation(() => {
      calls += 1;
      if (calls < 3) return Promise.resolve({ data: {} });
      return new Promise((resolve) => {
        resolvePost = resolve;
      });
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/onboarding"]}>
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/requests" element={<p>Destino solicitudes</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("radio", { name: /^trabajador/i }));
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    await user.type(await screen.findByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Apellidos"), "López");
    await user.type(screen.getByLabelText("Teléfono"), "5512345678");
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    expect(
      await screen.findByText("Tus documentos"),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Omitir por ahora" }),
    );

    expect(await screen.findByText("Creando tu perfil")).toBeInTheDocument();
    expect(mocks.post).toHaveBeenCalledWith(
      "/users/me/onboarding/",
      expect.objectContaining({
        rol: "trabajador",
        first_name: "Ana",
        last_name: "López",
        telefono: "5512345678",
        complete: true,
      }),
    );

    resolvePost({ data: {} });
    expect(
      await screen.findByText("Destino solicitudes"),
    ).toBeInTheDocument();
    expect(mocks.refreshUser).toHaveBeenCalled();
  });

  it("permite salir del onboarding en cualquier paso", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/onboarding"]}>
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/login" element={<p>Destino login</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(
      screen.getByRole("button", { name: /salir y continuar/i }),
    );
    expect(mocks.logout).toHaveBeenCalled();
    expect(await screen.findByText("Destino login")).toBeInTheDocument();
  });
});
