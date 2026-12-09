import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { StatusDot } from "../components/StatusDot";
import { Toast } from "../components/Toast";
import { VerificationBadge } from "../components/VerificationBadge";

describe("componentes base", () => {
  it("Button respeta disabled", () => {
    render(<Button disabled>Entrar</Button>);
    expect(screen.getByRole("button", { name: "Entrar" })).toBeDisabled();
  });

  it("Button en loading se deshabilita y marca aria-busy", () => {
    render(<Button loading>Entrar</Button>);
    const button = screen.getByRole("button", { name: "Entrar" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("Card compuesta renderiza header, body y footer", () => {
    render(
      <Card>
        <Card.Header>Encabezado</Card.Header>
        <Card.Body>Cuerpo</Card.Body>
        <Card.Footer>Pie</Card.Footer>
      </Card>,
    );
    expect(screen.getByText("Encabezado")).toBeInTheDocument();
    expect(screen.getByText("Cuerpo")).toBeInTheDocument();
    expect(screen.getByText("Pie")).toBeInTheDocument();
  });

  it("StatusDot incluye etiqueta textual ademas del color", () => {
    render(<StatusDot status="pending" />);
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
  });

  it("VerificationBadge muestra el sello de verificacion", () => {
    render(<VerificationBadge />);
    expect(screen.getByText("Trabajador verificado")).toBeInTheDocument();
  });

  it("EmptyState puede mostrar una accion", () => {
    render(<EmptyState title="Sin datos" action={<button>Crear</button>} />);
    expect(screen.getByText("Sin datos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear" })).toBeInTheDocument();
  });

  it("ErrorState ejecuta reintento", async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Fallo" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("Toast anuncia el mensaje", () => {
    render(<Toast message="Solicitud publicada" onClose={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Solicitud publicada");
  });
});
