import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  register: vi.fn().mockResolvedValue(undefined),
  get: vi.fn().mockResolvedValue({ data: { exists: false } }),
}));

vi.mock("../api/client", () => ({ api: { get: mocks.get } }));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    register: mocks.register,
    logout: vi.fn(),
  }),
}));

import { RegisterPage } from "../pages/RegisterPage";

beforeEach(() => {
  mocks.get.mockReset();
  mocks.get.mockResolvedValue({ data: { exists: false } });
  mocks.register.mockReset();
  mocks.register.mockResolvedValue(undefined);
});

describe("RegisterPage", () => {
  it("preselecciona trabajador desde la URL", () => {
    render(
      <MemoryRouter initialEntries={["/register?rol=trabajador"]}>
        <RegisterPage />
      </MemoryRouter>,
    );
    const trabajador = screen.getByRole("radio", { name: "trabajador" });
    expect(trabajador).toHaveAttribute("aria-checked", "true");
  });

  it("preselecciona cliente por defecto", () => {
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <RegisterPage />
      </MemoryRouter>,
    );
    const cliente = screen.getByRole("radio", { name: "cliente" });
    expect(cliente).toHaveAttribute("aria-checked", "true");
  });

  it("ante correo duplicado deriva al login con el identificador", async () => {
    mocks.register.mockRejectedValueOnce({
      response: { data: { email: ["Este correo ya esta registrado."] } },
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<p>Destino login</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Email"), "ana@example.com");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.type(
      await screen.findByLabelText("Teléfono"),
      "5512345678",
    );
    await user.type(screen.getByLabelText("Contraseña"), "Secreta123!");
    await user.type(
      screen.getByLabelText("Confirmar contraseña"),
      "Secreta123!",
    );
    await user.click(
      screen.getByRole("button", { name: "Crear cuenta de cliente" }),
    );

    expect(await screen.findByText("Destino login")).toBeInTheDocument();
  });

  async function fillAccessStep(
    user: ReturnType<typeof userEvent.setup>,
    password: string,
    confirm: string,
  ) {
    await user.type(screen.getByLabelText("Email"), "nuevo@example.com");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.type(
      await screen.findByLabelText("Teléfono"),
      "5512345678",
    );
    await user.type(screen.getByLabelText("Contraseña"), password);
    await user.type(screen.getByLabelText("Confirmar contraseña"), confirm);
  }

  it("valida que las contraseñas coincidan antes de enviar", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <RegisterPage />
      </MemoryRouter>,
    );

    await fillAccessStep(user, "Secreta123!", "Distinta123!");
    await user.click(
      screen.getByRole("button", { name: "Crear cuenta de cliente" }),
    );

    expect(
      await screen.findByText("Las contraseñas no coinciden."),
    ).toBeInTheDocument();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("muestra el motivo real del servidor si la contraseña no cumple", async () => {
    mocks.register.mockRejectedValueOnce({
      response: {
        data: {
          password: ["La contrasena es demasiado comun."],
        },
      },
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <RegisterPage />
      </MemoryRouter>,
    );

    await fillAccessStep(user, "Segura123!", "Segura123!");
    await user.click(
      screen.getByRole("button", { name: "Crear cuenta de cliente" }),
    );

    expect(
      await screen.findByText(/demasiado comun/),
    ).toBeInTheDocument();
  });

  it("no envía al servidor una contraseña débil", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <RegisterPage />
      </MemoryRouter>,
    );

    await fillAccessStep(user, "abc123", "abc123");
    await user.click(
      screen.getByRole("button", { name: "Crear cuenta de cliente" }),
    );

    expect(
      await screen.findByText(/aún no cumple la normativa/),
    ).toBeInTheDocument();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("detecta el correo duplicado al dar Continuar y salta al login", async () => {
    mocks.get.mockResolvedValueOnce({ data: { exists: true } });
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<p>Destino login</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Email"), "ana@example.com");
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    expect(await screen.findByText("Destino login")).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledWith("/auth/check/", {
      params: { identifier: "ana@example.com" },
    });
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("cambia el panel de marca al elegir trabajador", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <RegisterPage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("radio", { name: "trabajador" }));
    expect(
      screen.getByText("Recibe trabajo en tu zona."),
    ).toBeInTheDocument();
  });
});
