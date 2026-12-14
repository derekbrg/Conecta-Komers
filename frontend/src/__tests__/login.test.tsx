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

    await user.type(screen.getByLabelText("Email o teléfono"), "a@b.com");
    await user.type(screen.getByLabelText("Contraseña"), "Secreta123!");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(mocks.login).toHaveBeenCalledWith("a@b.com", "Secreta123!");
  });

  it("también envía el teléfono como identificador", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Email o teléfono"), "5555555555");
    await user.type(screen.getByLabelText("Contraseña"), "Secreta123!");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(mocks.login).toHaveBeenCalledWith("5555555555", "Secreta123!");
  });

  it("precarga el identificador y avisa si viene de un duplicado", async () => {
    render(
      <MemoryRouter
        initialEntries={["/login?identifier=ana%40example.com&notice=cuenta-existente"]}
      >
        <LoginPage />
      </MemoryRouter>,
    );

    const input = await screen.findByLabelText("Email o teléfono");
    expect((input as HTMLInputElement).value).toBe("ana@example.com");
    expect(
      screen.getByText("Este identificador ya tiene una cuenta. Inicia sesión."),
    ).toBeInTheDocument();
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
