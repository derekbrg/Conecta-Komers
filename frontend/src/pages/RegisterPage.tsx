import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { CheckIcon } from "../components/CheckIcon";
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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const content = ROLE_CONTENT[form.rol];

  const passwordRequirements = [
    { label: "Al menos 8 caracteres", ok: form.password.length >= 8 },
    { label: "Una mayúscula", ok: /[A-ZÁÉÍÓÚÑ]/.test(form.password) },
    { label: "Una minúscula", ok: /[a-záéíóúñ]/.test(form.password) },
    { label: "Un número", ok: /\d/.test(form.password) },
    { label: "Un símbolo (ej. !@#$%)", ok: /[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]/.test(form.password) },
  ];

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function goTo(index: number) {
    setDirection(index > step ? 1 : -1);
    setError("");
    setStep(index);
  }

  async function handleNext() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Escribe un correo válido para continuar.");
      return;
    }
    setCheckingEmail(true);
    setError("");
    try {
      const { data } = await api.get<{ exists: boolean }>("/auth/check/", {
        params: { identifier: form.email.trim() },
      });
      if (data.exists) {
        navigate(
          `/login?identifier=${encodeURIComponent(form.email.trim())}&notice=cuenta-existente`,
          { replace: true },
        );
        return;
      }
    } catch {
      setError("No pudimos verificar tu correo. Intenta de nuevo.");
      return;
    } finally {
      setCheckingEmail(false);
    }
    goTo(1);
  }

  function handleFormSubmit(event: FormEvent) {
    // Enter en el paso 1 avanza (con chequeo), no envia el registro.
    if (step === 0) {
      event.preventDefault();
      void handleNext();
      return;
    }
    void handleSubmit(event);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.password) {
      setError("Escribe una contraseña para crear tu cuenta.");
      return;
    }
    if (form.password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    // Validacion previa: evita POSTs condenados al 400 (y su ruido en consola).
    if (!passwordRequirements.every((requirement) => requirement.ok)) {
      setError("Tu contraseña aún no cumple la normativa: revisa la lista.");
      return;
    }
    const lowerPassword = form.password.toLowerCase();
    const emailLocal = form.email.split("@")[0]?.toLowerCase() ?? "";
    const commonPasswords = [
      "password",
      "password1",
      "password123",
      "123456",
      "1234567",
      "12345678",
      "123456789",
      "qwerty",
      "letmein",
      "admin",
      "admin123",
      "welcome",
      "iloveyou",
    ];
    if (
      commonPasswords.includes(lowerPassword) ||
      (emailLocal.length >= 3 && lowerPassword.includes(emailLocal))
    ) {
      setError("Esa contraseña es demasiado común o parecida a tu correo.");
      return;
    }
    const phoneDigits = form.telefono.replace(/\D/g, "");
    const nationalPhone =
      phoneDigits.startsWith("52") && phoneDigits.length === 12
        ? phoneDigits.slice(2)
        : phoneDigits.startsWith("0") && phoneDigits.length === 11
          ? phoneDigits.slice(1)
          : phoneDigits;
    if (nationalPhone.length !== 10) {
      setError("Escribe un teléfono válido de 10 dígitos.");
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
    } catch (err) {
      const data = (
        err as { response?: { data?: Record<string, unknown> } }
      )?.response?.data;
      const duplicate =
        (Array.isArray(data?.email) && String(data.email[0]).includes("ya esta registrado")
          ? form.email
          : null) ??
        (Array.isArray(data?.telefono) &&
        String(data.telefono[0]).includes("ya esta registrado")
          ? form.telefono
          : null);
      if (duplicate) {
        navigate(
          `/login?identifier=${encodeURIComponent(duplicate)}&notice=cuenta-existente`,
          { replace: true },
        );
        return;
      }
      const fieldMessages = data
        ? Object.values(data).flatMap((value) =>
            Array.isArray(value)
              ? value.map(String)
              : typeof value === "string"
                ? [value]
                : [],
          )
        : [];
      const specific = fieldMessages.filter(
        (message) => !message.includes("ya esta registrado"),
      );
      if (specific.length > 0) {
        setError(specific.join(" "));
        return;
      }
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

      <form onSubmit={handleFormSubmit} className="mt-6">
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
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Ej. 5512345678"
                  hint="Requerido y único. También lo usarás para iniciar sesión."
                  value={form.telefono}
                  onChange={(event) => update("telefono", event.target.value)}
                  required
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
                <ul className="mb-4 space-y-1" aria-live="polite">
                  {passwordRequirements.map((requirement) => (
                    <li
                      key={requirement.label}
                      className={`flex items-center gap-2 text-meta ${
                        requirement.ok
                          ? "font-medium text-ink"
                          : "text-ink-2"
                      }`}
                    >
                      <CheckIcon
                        size={14}
                        className={
                          requirement.ok
                            ? "shrink-0 text-violet-strong"
                            : "shrink-0 text-ink-2/40"
                        }
                      />
                      {requirement.label}
                    </li>
                  ))}
                </ul>
                <Input
                  label="Confirmar contraseña"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setError("");
                  }}
                  required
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
          <Button
            type="button"
            arrow
            loading={checkingEmail}
            className="w-full"
            onClick={() => void handleNext()}
          >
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
