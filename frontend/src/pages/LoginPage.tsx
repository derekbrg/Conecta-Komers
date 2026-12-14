import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { GoogleAuthButton } from "../components/GoogleAuthButton";
import { Input } from "../components/Input";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState(
    () => searchParams.get("identifier") ?? "",
  );
  const existingNotice = searchParams.get("notice") === "cuenta-existente";
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(identifier, password);
      navigate("/requests", { replace: true });
    } catch {
      setError("Credenciales inválidas. Revisa tus datos e intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Bienvenido de nuevo"
      title="Iniciar sesión"
      subtitle="Accede para publicar o encontrar trabajo."
      panelTitle="Todo comienza con una conexión."
      panelBody="Inicia sesión para publicar solicitudes, recibir propuestas y dar seguimiento a cada servicio, del primer mensaje a la calificación final."
    >
      {existingNotice ? (
        <p
          role="status"
          className="mb-4 rounded-input border border-mint bg-mint-soft/60 px-3 py-2.5 text-meta font-medium text-ink"
        >
          Este identificador ya tiene una cuenta. Inicia sesión.
        </p>
      ) : null}
      <form onSubmit={handleSubmit}>
        <Input
          label="Email o teléfono"
          type="text"
          autoComplete="username"
          placeholder="tu@correo.com o tu celular"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
        />
        <Input
          label="Contraseña"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          trailing={
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center rounded-input px-2 text-meta text-ink-2 hover:text-ink"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? "Ocultar" : "Mostrar"}
            </button>
          }
        />
        {error ? (
          <p
            role="alert"
            className="mb-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
          >
            {error}
          </p>
        ) : null}
        <Button type="submit" loading={submitting} arrow className="w-full">
          {submitting ? "Entrando…" : "Entrar"}
        </Button>
      </form>

      <GoogleAuthButton />

      <div className="mt-8 border-t border-line pt-6">
        <p className="text-body text-ink-2">
          ¿No tienes cuenta?{" "}
          <Link
            className="font-semibold text-violet-strong underline-offset-4 hover:underline"
            to="/register"
          >
            Regístrate
          </Link>
        </p>
        <p className="mt-4 text-meta text-ink-2">
          Pago directo entre las partes · Verificación INE/RFC
        </p>
      </div>
    </AuthShell>
  );
}
