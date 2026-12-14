import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { BrandedLoader } from "../components/BrandedLoader";
import { Button } from "../components/Button";
import { CheckIcon } from "../components/CheckIcon";
import { Dropdown } from "../components/Dropdown";
import { Input } from "../components/Input";
import { EASE_OUT } from "../components/motion/tokens";
import { StepProgress } from "../components/StepProgress";

const ROLE_CARDS = [
  {
    value: "cliente",
    title: "Cliente",
    body: "Publica solicitudes y recibe propuestas de trabajadores verificados.",
  },
  {
    value: "trabajador",
    title: "Trabajador",
    body: "Postúlate a trabajos de tu oficio y construye tu reputación con cada servicio.",
  },
] as const;

export function OnboardingPage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [rol, setRol] = useState<"cliente" | "trabajador">(
    user?.rol === "trabajador" ? "trabajador" : "cliente",
  );
  const [form, setForm] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    telefono: user?.telefono ?? "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  const [docType, setDocType] = useState("ine");
  const [docNumber, setDocNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  const isAdmin = user?.rol === "admin";
  const isWorker = !isAdmin && rol === "trabajador";
  const steps = isWorker
    ? ["Tu rol", "Tus datos", "Documentos"]
    : ["Tu rol", "Tus datos"];

  function goTo(index: number) {
    setDirection(index > step ? 1 : -1);
    setError("");
    setStep(index);
  }

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  async function handleExit() {
    await logout();
    navigate("/login", { replace: true });
  }

  async function savePartial(payload: Record<string, unknown>) {
    await api.post("/users/me/onboarding/", { ...payload, complete: false });
  }

  function phoneLooksValid(value: string): boolean {
    const digits = value.replace(/\D/g, "");
    const national =
      digits.startsWith("52") && digits.length === 12 ? digits.slice(2) : digits;
    return national.length === 10;
  }

  async function handleContinueFromRol() {
    setError("");
    if (isAdmin) {
      goTo(1);
      return;
    }
    setSavingProgress(true);
    try {
      await savePartial({ rol });
      goTo(1);
    } catch {
      setError("No pudimos guardar tu avance. Intenta de nuevo.");
    } finally {
      setSavingProgress(false);
    }
  }

  async function handleContinueFromDatos() {
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError("Escribe tu nombre y apellidos para continuar.");
      return;
    }
    if (!phoneLooksValid(form.telefono)) {
      setError("Escribe un teléfono válido de 10 dígitos.");
      return;
    }
    setError("");
    setSavingProgress(true);
    try {
      await savePartial({
        rol,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        telefono: form.telefono.trim(),
      });
      goTo(2);
    } catch {
      setError("No pudimos guardar tu avance. Intenta de nuevo.");
    } finally {
      setSavingProgress(false);
    }
  }

  async function finish(sendDocuments: boolean) {
    setError("");
    if (sendDocuments && !docNumber.trim()) {
      setError("Escribe el número de documento o elige Omitir por ahora.");
      return;
    }
    setSubmitting(true);
    try {
      if (sendDocuments) {
        const payload = new FormData();
        payload.append("document_type", docType);
        payload.append("document_number", docNumber.trim());
        if (docFile) payload.append("document_photo", docFile);
        await api.post("/verifications/", payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      await api.post("/users/me/onboarding/", {
        rol,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        telefono: form.telefono.trim(),
        complete: true,
      });
      await refreshUser();
      navigate("/requests", { replace: true });
    } catch {
      setError(
        "No pudimos completar tu perfil. Revisa tus datos e intenta de nuevo.",
      );
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await finish(false);
  }

  if (!user) {
    return <BrandedLoader label="Cargando tu espacio" />;
  }

  return (
    <>
      {submitting ? <BrandedLoader label="Creando tu perfil" /> : null}

      <AuthShell
        eyebrow="Primer acceso · Onboarding"
        title="Completa tu perfil"
        subtitle="Cuéntanos quién eres para habilitar tu espacio."
        panelTitle="Todo comienza con una conexión."
        panelBody="Con tu rol y tus datos listos podrás publicar, postularte y dar seguimiento a cada servicio."
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleExit}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-meta font-semibold text-ink-2 underline-offset-4 hover:text-violet-strong hover:underline"
          >
            Salir y continuar después
          </button>
        </div>

        <div className="mt-2">
          <StepProgress steps={steps} current={step} onStepClick={goTo} />
        </div>

        <form
          onSubmit={(event) => {
            // Enter avanza de paso; solo el ultimo paso finaliza.
            if (step === 2) {
              event.preventDefault();
              void finish(!!docNumber.trim());
            } else if (step === steps.length - 1) {
              void handleSubmit(event);
            } else if (step === 0) {
              event.preventDefault();
              void handleContinueFromRol();
            } else {
              event.preventDefault();
              void handleContinueFromDatos();
            }
          }}
          className="mt-6"
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`${rol}-${step}`}
              custom={direction}
              initial={{ opacity: 0, x: reduced ? 0 : 28 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduced ? 0 : -28 * direction }}
              transition={{ duration: reduced ? 0 : 0.32, ease: EASE_OUT }}
            >
              {step === 0 ? (
                <div>
                  <span className="label">Soy</span>
                  {isAdmin ? (
                    <p className="rounded-input border border-violet/30 bg-violet-soft/60 px-4 py-3 text-body text-ink-2">
                      Tu cuenta es administradora; no necesitas elegir un rol
                      para entrar.
                    </p>
                  ) : (
                    <div
                      className="grid gap-3 sm:grid-cols-2"
                      role="radiogroup"
                      aria-label="Tipo de usuario"
                    >
                      {ROLE_CARDS.map((card) => {
                        const active = rol === card.value;
                        return (
                          <button
                            key={card.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setRol(card.value)}
                            className={`min-h-[110px] rounded-sheet border p-4 text-left transition-colors ${
                              active
                                ? "border-action bg-violet-soft/60"
                                : "border-line bg-surface hover:bg-violet-soft/40"
                            }`}
                          >
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-title font-semibold text-ink">
                                {card.title}
                              </span>
                              {active ? (
                                <CheckIcon
                                  size={18}
                                  className="shrink-0 text-violet-strong"
                                />
                              ) : null}
                            </span>
                            <span className="mt-1 block text-meta text-ink-2">
                              {card.body}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}

              {step === 1 ? (
                <div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Nombre"
                      autoComplete="given-name"
                      value={form.first_name}
                      onChange={(e) => update("first_name", e.target.value)}
                      required
                    />
                    <Input
                      label="Apellidos"
                      autoComplete="family-name"
                      value={form.last_name}
                      onChange={(e) => update("last_name", e.target.value)}
                      required
                    />
                  </div>
                  <Input
                    label="Teléfono"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Ej. 5512345678"
                    hint="Requerido y único. También lo usarás para iniciar sesión."
                    value={form.telefono}
                    onChange={(e) => update("telefono", e.target.value)}
                    required
                  />
                </div>
              ) : null}

              {step === 2 ? (
                <div>
                  <h2 className="text-title font-semibold text-ink">
                    Tus documentos
                  </h2>
                  <p className="mt-1 text-body text-ink-2">
                    Opcional por ahora: puedes explorar las solicitudes, pero
                    necesitarás la verificación aprobada para postularte.
                  </p>
                  <div className="mt-5 space-y-4">
                    <Dropdown
                      id="onboarding-doc-type"
                      label="Tipo de documento"
                      value={docType}
                      options={[
                        { value: "ine", label: "INE" },
                        { value: "rfc", label: "RFC" },
                      ]}
                      onChange={setDocType}
                    />
                    <Input
                      label="Número de documento"
                      value={docNumber}
                      onChange={(e) => setDocNumber(e.target.value)}
                      placeholder={
                        docType === "ine" ? "Ej. ABC1234567890" : "Ej. ABCD123456XYZ"
                      }
                    />
                    <div>
                      <label className="label" htmlFor="onboarding-doc-photo">
                        Foto del documento
                      </label>
                      <input
                        id="onboarding-doc-photo"
                        type="file"
                        accept="image/*,.pdf"
                        className="field file:mr-3 file:rounded-pill file:border-0 file:bg-violet-soft file:px-3 file:py-1 file:text-meta file:font-semibold file:text-violet-strong"
                        onChange={(e) =>
                          setDocFile(e.target.files?.[0] ?? null)
                        }
                      />
                    </div>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
            >
              {error}
            </p>
          ) : null}

          {step === 0 ? (
            <Button
              type="button"
              arrow
              loading={savingProgress}
              className="mt-6 w-full"
              onClick={handleContinueFromRol}
            >
              Continuar
            </Button>
          ) : step === 1 && isWorker ? (
            <div className="mt-6 flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => goTo(0)}
              >
                <span aria-hidden="true">←</span> Atrás
              </Button>
              <Button
                type="button"
                arrow
                loading={savingProgress}
                className="flex-1"
                onClick={handleContinueFromDatos}
              >
                Continuar
              </Button>
            </div>
          ) : step === 2 ? (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={() => goTo(1)}
              >
                <span aria-hidden="true">←</span> Atrás
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                disabled={submitting}
                onClick={() => finish(false)}
              >
                Omitir por ahora
              </Button>
              <Button
                type="button"
                arrow
                loading={submitting}
                className="flex-1"
                onClick={() => finish(true)}
              >
                Enviar y finalizar
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => goTo(0)}
              >
                <span aria-hidden="true">←</span> Atrás
              </Button>
              <Button
                type="submit"
                loading={submitting}
                arrow
                className="flex-1"
              >
                Completar perfil
              </Button>
            </div>
          )}
        </form>
      </AuthShell>
    </>
  );
}
