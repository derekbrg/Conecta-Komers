import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
}));

vi.mock("../api/client", () => ({
  api: { get: mocks.get, post: mocks.post, patch: mocks.patch },
}));

const profileUser = {
  id: "u1",
  email: "worker@example.com",
  telefono: "5512345678",
  rol: "trabajador",
  estado: "activo",
  first_name: "Ana",
  last_name: "López",
  date_joined: "2026-01-15T00:00:00Z",
  onboarding_completed_at: "2026-01-16T00:00:00Z",
  profile_completion_percent: 100,
  profile_pending_items: [],
};

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: profileUser,
    loading: false,
    busyLabel: null,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    register: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    refreshUser: vi.fn().mockResolvedValue(profileUser),
  }),
}));

import { ProfilePage } from "../pages/ProfilePage";

function paginated(results: unknown[], count = results.length) {
  return { data: { count, next: null, previous: null, results } };
}

describe("ProfilePage", () => {
  beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
    mocks.patch.mockReset();
    mocks.get.mockImplementation((url: string) => {
      if (url === "/users/me/") return Promise.resolve({ data: profileUser });
      if (url === "/requests/") return Promise.resolve(paginated([]));
      if (url === "/bids/") return Promise.resolve(paginated([{}, {}], 2));
      if (url === "/services/")
        return Promise.resolve(paginated([{ status: "completed" }]));
      if (url === "/ratings/")
        return Promise.resolve(
          paginated([
            { rated_user: "u1", score: 5 },
            { rated_user: "u1", score: 4 },
            { rated_user: "otro", score: 1 },
          ]),
        );
      if (url === "/verifications/")
        return Promise.resolve(
          paginated([
            {
              id: "v1",
              worker: "u1",
              worker_email: "worker@example.com",
              document_type: "ine",
              status: "verified",
              verified_at: "2026-02-01T00:00:00Z",
              rejection_reason: "",
              created_at: "2026-01-20T00:00:00Z",
            },
          ]),
        );
      return Promise.reject(new Error(url));
    });
  });

  it("muestra identidad, rol, estadisticas y verificacion", async () => {
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Ana López")).toBeInTheDocument();
    expect(screen.getByText("Trabajador verificado.")).toBeInTheDocument();
    expect(screen.getByText("4,5")).toBeInTheDocument();
    expect(screen.getByText("Postulaciones")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("Perfil completo")).toBeInTheDocument();
    expect(screen.getByText("Tema")).toBeInTheDocument();
  });

  it("guarda los datos personales con PATCH /users/me/", async () => {
    mocks.patch.mockResolvedValue({
      data: { ...profileUser, first_name: "Ana María" },
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    const nameInput = await screen.findByLabelText("Nombre");
    await user.clear(nameInput);
    await user.type(nameInput, "Ana María");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(mocks.patch).toHaveBeenCalledWith(
      "/users/me/",
      expect.objectContaining({
        first_name: "Ana María",
        email: "worker@example.com",
        telefono: "5512345678",
      }),
    );
    expect(await screen.findByText("Perfil actualizado.")).toBeInTheDocument();
  });
});
