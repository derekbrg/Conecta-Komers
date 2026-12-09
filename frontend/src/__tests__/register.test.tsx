import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ register: vi.fn().mockResolvedValue(undefined) }));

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
