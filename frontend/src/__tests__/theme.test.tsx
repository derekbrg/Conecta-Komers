import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "../components/ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("alterna el modo oscuro y lo persiste", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: /modo oscuro/i });
    await user.click(button);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("conkom.theme")).toBe("dark");
  });

  it("parte del tema claro por defecto", () => {
    render(<ThemeToggle />);
    expect(
      screen.getByRole("button", { name: /modo oscuro/i }),
    ).toBeInTheDocument();
  });
});
