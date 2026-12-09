import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { GoogleAuthButton } from "../components/GoogleAuthButton";
import { Input } from "../components/Input";

const ROLE_CONTENT = {
  cliente: {
    subtitle: "Publica servicios y recibe propuestas.",
    panelTitle: "Encuentra quien lo resuelva.",
    panelBody:
      "Publica tu solicitud y recibe propuestas de trabajadores verificados de tu zona.",
    tone: "violet" as const,
  },
  trabajador: {
    subtitle: "Recibe trabajo en tu oficio y zona.",
    panelTitle: "Recibe trabajo en tu zona.",
    panelBody:
      "Postúlate a solicitudes de tu oficio y construye tu reputación con cada servicio.",
    tone: "ink" as const,
  },
};

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("rol") === "trabajador" ? "trabajador" : "cliente";

  const [form, setForm] = useState({
    email: "",
    telefono: "",
    password: "",
    rol: initialRole as "cliente" | "trabajador",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const content = ROLE_CONTENT[form.rol];

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({
        email: form.email,
        telefono: form.telefono || undefined,
        password: form.password,
        rol: form.rol,
      });
      navigate("/requests", { replace: true });
    } catch {
      setError("No se pudo crear la cuenta. Revisa los datos.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Crear cuenta"
      subtitle={content.subtitle}
      panelTitle={content.panelTitle}
      panelBody={content.panelBody}
      panelTone={content.tone}
    >
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <span className="label">Soy</span>
          <div className="relative rounded-pill border border-line bg-canvas p-1">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-pill bg-action transition-transform duration-300"
              style={{
                transform:
                  form.rol === "trabajador" ? "translateX(100%)" : "translateX(0)",
              }}
            />
            <div className="relative grid grid-cols-2">
              {(["cliente", "trabajador"] as const).map((role) => {
                const active = form.rol === role;
                return (
                  <button
                    key={role}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update("rol", role)}
                    className={`relative z-10 min-h-[44px] rounded-pill px-3 text-body font-semibold capitalize transition-colors ${
                      active ? "text-white" : "text-ink-2"
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          required
        />
        <Input
          label="Teléfono"
          hint="Opcional. No puede repetirse."
          value={form.telefono}
          onChange={(event) => update("telefono", event.target.value)}
        />
        <Input
          label="Contraseña"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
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
          <p role="alert" className="mb-4 text-meta text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" loading={submitting} className="w-full">
          {submitting
            ? "Creando…"
            : form.rol === "trabajador"
              ? "Crear cuenta de trabajador"
              : "Crear cuenta de cliente"}
        </Button>
      </form>

      <GoogleAuthButton rol={form.rol} />

      <p className="mt-6 text-body text-ink-2">
        ¿Ya tienes cuenta?{" "}
        <Link className="font-medium text-violet-strong hover:underline" to="/login">
          Inicia sesión
        </Link>
      </p>
    </AuthShell>
  );
}
