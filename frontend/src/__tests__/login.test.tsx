import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  login: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    login: mocks.login,
    loginWithGoogle: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

import { LoginPage } from "../pages/LoginPage";

describe("LoginPage", () => {
  beforeEach(() => {
    mocks.login.mockClear();
  });

  it("envía las credenciales al formulario", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Contraseña"), "Secreta123!");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(mocks.login).toHaveBeenCalledWith("a@b.com", "Secreta123!");
  });

  it("muestra Google y avisa si no está configurado", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );
    await user.click(
      screen.getByRole("button", { name: /continuar con google/i }),
    );
    expect(
      screen.getByText(/Google aún no está configurado/i),
    ).toBeInTheDocument();
  });
});
