import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { GoogleAuthButton } from "../components/GoogleAuthButton";
import { Input } from "../components/Input";
import { EASE_OUT } from "../components/motion/tokens";
import { StepProgress } from "../components/StepProgress";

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

const STEPS = ["Tu perfil", "Acceso"];

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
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
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const content = ROLE_CONTENT[form.rol];

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function goTo(index: number) {
    setDirection(index > step ? 1 : -1);
    setError("");
    setStep(index);
  }

  function handleNext() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Escribe un correo válido para continuar.");
      return;
    }
    goTo(1);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.password) {
      setError("Escribe una contraseña para crear tu cuenta.");
      return;
    }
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
      eyebrow="Únete a Conecta Komers"
      title="Crear cuenta"
      subtitle={content.subtitle}
      panelTitle={content.panelTitle}
      panelBody={content.panelBody}
      panelTone={content.tone}
    >
      <StepProgress steps={STEPS} current={step} onStepClick={goTo} />

      <form onSubmit={handleSubmit} className="mt-6">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: reduced ? 0 : 28 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduced ? 0 : -28 * direction }}
            transition={{ duration: reduced ? 0 : 0.32, ease: EASE_OUT }}
          >
            {step === 0 ? (
              <div>
                <div className="mb-4">
                  <span className="label">Soy</span>
                  <div className="relative rounded-pill border border-line bg-canvas p-1">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-pill bg-action transition-transform duration-300"
                      style={{
                        transform:
                          form.rol === "trabajador"
                            ? "translateX(100%)"
                            : "translateX(0)",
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
                />
              </div>
            ) : null}

            {step === 1 ? (
              <div>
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
                  trailing={
                    <button
                      type="button"
                      className="inline-flex min-h-[44px] items-center rounded-input px-2 text-meta text-ink-2 hover:text-ink"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                      }
                    >
                      {showPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  }
                />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {error ? (
          <p
            role="alert"
            className="mb-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
          >
            {error}
          </p>
        ) : null}

        {step === 0 ? (
          <Button type="button" arrow className="w-full" onClick={handleNext}>
            Continuar
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => goTo(0)}
            >
              <span aria-hidden="true">←</span> Atrás
            </Button>
            <Button type="submit" loading={submitting} arrow className="flex-1">
              {submitting
                ? "Creando…"
                : form.rol === "trabajador"
                  ? "Crear cuenta de trabajador"
                  : "Crear cuenta de cliente"}
            </Button>
          </div>
        )}
      </form>

      {step === 0 ? <GoogleAuthButton rol={form.rol} /> : null}

      <p className="mt-6 text-body text-ink-2">
        ¿Ya tienes cuenta?{" "}
        <Link className="font-medium text-violet-strong hover:underline" to="/login">
          Inicia sesión
        </Link>
      </p>
    </AuthShell>
  );
}
