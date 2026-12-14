import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Category, Paginated } from "../api/types";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { CheckIcon } from "../components/CheckIcon";
import { Dropdown } from "../components/Dropdown";
import { Input } from "../components/Input";
import { EASE_OUT } from "../components/motion/tokens";
import { Reveal } from "../components/Reveal";
import { StepProgress } from "../components/StepProgress";

const STEPS = ["El servicio", "Dónde", "Presupuesto", "Revisión"];

export function NewRequestPage() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    category: "",
    description: "",
    address: "",
    postal_code: "",
    budget: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    api
      .get<Paginated<Category>>("/categories/")
      .then((response) => setCategories(response.data.results));
  }, []);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function goTo(index: number) {
    setDirection(index > step ? 1 : -1);
    setError("");
    setStep(index);
  }

  function handleNext() {
    if (step === 0) {
      if (!form.category) {
        setError("Selecciona una categoría para continuar.");
        return;
      }
      if (!form.description.trim()) {
        setError("Describe lo que necesitas para continuar.");
        return;
      }
    }
    if (step === 1) {
      if (!form.address.trim()) {
        setError("Escribe la dirección del servicio para continuar.");
        return;
      }
      if (!/^\d{5}$/.test(form.postal_code.trim())) {
        setError("Escribe un código postal válido de 5 dígitos.");
        return;
      }
    }
    if (step === 2 && form.budget.trim() && !/^\d+(\.\d{1,2})?$/.test(form.budget.trim())) {
      setError("Escribe un presupuesto válido o déjalo vacío.");
      return;
    }
    goTo(step + 1);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.category) {
      setError("Selecciona una categoría para publicar tu solicitud.");
      goTo(0);
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/requests/", {
        category: form.category,
        description: form.description,
        address: form.address,
        postal_code: form.postal_code,
        budget: form.budget || null,
      });
      navigate("/requests", {
        replace: true,
        state: { toast: "Solicitud publicada" },
      });
    } catch {
      setError("No se pudo crear la solicitud.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedCategory = categories.find((item) => item.id === form.category);

  return (
    <section>
      <Reveal>
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-meta font-semibold text-violet-strong underline-offset-4 hover:underline"
        >
          <span aria-hidden="true">←</span> Volver a solicitudes
        </Link>
        <p className="mt-6 text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
          Publicar · Nueva solicitud
        </p>
        <h1 className="mt-3 max-w-[16ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem]">
          ¿Qué necesitas resolver?
        </h1>
        <p className="mt-3 max-w-xl text-lead text-ink-2">
          Un paso a la vez: describe el trabajo, indica tu zona y deja un
          presupuesto opcional. Los profesionales compatibles lo verán así.
        </p>
        <div className="mt-5 h-px w-24 bg-violet" aria-hidden="true" />
      </Reveal>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal variant="left" delay={0.08}>
          <Card className="rounded-sheet p-6 sm:p-8">
            <StepProgress steps={STEPS} current={step} onStepClick={goTo} />

            <form
              onSubmit={(event) => {
                // Enter avanza de paso; solo el ultimo paso publica.
                if (step === STEPS.length - 1) {
                  void handleSubmit(event);
                } else {
                  event.preventDefault();
                  handleNext();
                }
              }}
              className="mt-7"
            >
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={step}
                  custom={direction}
                  initial={{ opacity: 0, x: reduced ? 0 : 28 * direction }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduced ? 0 : -28 * direction }}
                  transition={{
                    duration: reduced ? 0 : 0.32,
                    ease: EASE_OUT,
                  }}
                >
                  {step === 0 ? (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-title font-semibold text-ink">
                          El servicio
                        </h2>
                        <p className="mt-0.5 text-meta text-ink-2">
                          Qué necesitas y en qué categoría encaja.
                        </p>
                      </div>
                      <Dropdown
                        id="category"
                        label="Categoría"
                        value={form.category}
                        placeholder="Selecciona una categoría"
                        options={categories.map((category) => ({
                          value: category.id,
                          label: category.name,
                        }))}
                        onChange={(value) => update("category", value)}
                      />
                      <div>
                        <label className="label" htmlFor="description">
                          Descripción
                        </label>
                        <textarea
                          id="description"
                          className="field min-h-[130px] resize-none sm:resize-y"
                          placeholder="Ej. Fuga de agua en el baño principal, revisar llave de paso y cambiar empaque…"
                          value={form.description}
                          onChange={(e) => update("description", e.target.value)}
                        />
                        <p className="mt-1 text-meta text-ink-2">
                          Mientras más concreto seas, mejores cotizaciones
                          recibes.
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {step === 1 ? (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-title font-semibold text-ink">
                          Dónde
                        </h2>
                        <p className="mt-0.5 text-meta text-ink-2">
                          La zona ayuda a conectar con profesionales cercanos.
                        </p>
                      </div>
                      <Input
                        label="Dirección"
                        placeholder="Calle y número, colonia o referencia"
                        value={form.address}
                        onChange={(e) => update("address", e.target.value)}
                      />
                      <Input
                        label="Código postal"
                        className="font-mono"
                        inputMode="numeric"
                        maxLength={5}
                        placeholder="06000"
                        hint="5 dígitos. Tu CP define quién puede verte."
                        value={form.postal_code}
                        onChange={(e) => update("postal_code", e.target.value)}
                      />
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-title font-semibold text-ink">
                          Presupuesto
                        </h2>
                        <p className="mt-0.5 text-meta text-ink-2">
                          Opcional: un punto de referencia para las propuestas.
                        </p>
                      </div>
                      <Input
                        label="Presupuesto (opcional)"
                        inputMode="decimal"
                        placeholder="0"
                        icon={
                          <span className="text-body font-semibold" aria-hidden="true">
                            $
                          </span>
                        }
                        hint="Déjalo vacío si prefieres recibir cotizaciones sin tope."
                        value={form.budget}
                        onChange={(e) => update("budget", e.target.value)}
                      />
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div>
                      <h2 className="text-title font-semibold text-ink">
                        Revisa y publica
                      </h2>
                      <p className="mt-0.5 text-meta text-ink-2">
                        Así verán tu solicitud los profesionales.
                      </p>
                      <dl className="mt-5 space-y-4 rounded-input bg-surface-soft p-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
                        <div>
                          <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
                            Categoría
                          </dt>
                          <dd className="mt-1 text-body font-semibold text-ink">
                            {selectedCategory?.name ?? "Sin categoría"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
                            Presupuesto
                          </dt>
                          <dd className="mt-1 font-mono text-body text-ink">
                            {form.budget ? `$${form.budget} MXN` : "Abierto"}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
                            Descripción
                          </dt>
                          <dd className="mt-1 break-words text-body text-ink">
                            {form.description}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
                            Dirección
                          </dt>
                          <dd className="mt-1 break-words text-body text-ink">
                            {form.address}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
                            Código postal
                          </dt>
                          <dd className="mt-1 font-mono text-body text-ink">
                            {form.postal_code}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {error ? (
                <p
                  role="alert"
                  className="mt-6 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
                >
                  {error}
                </p>
              ) : null}

              <div className="mt-8 flex gap-2 border-t border-line pt-6">
                {step > 0 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1 sm:flex-none"
                    onClick={() => goTo(step - 1)}
                  >
                    <span aria-hidden="true">←</span> Atrás
                  </Button>
                ) : null}
                {step < STEPS.length - 1 ? (
                  <Button
                    type="button"
                    arrow
                    className="flex-1 sm:flex-none"
                    onClick={handleNext}
                  >
                    Continuar
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    loading={submitting}
                    arrow
                    className="flex-1 sm:flex-none"
                  >
                    {submitting ? "Creando…" : "Publicar solicitud"}
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </Reveal>

        <Reveal variant="right" delay={0.16}>
          <aside className="lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-sheet bg-violet-deep p-6 text-white sm:p-8">
              <p className="text-meta font-semibold uppercase tracking-[0.18em] text-white/70">
                Vista previa
              </p>
              <p className="mt-3 max-w-[18ch] text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.02em]">
                Así verán tu solicitud.
              </p>

              <div className="mt-6 rounded-card bg-surface p-4 text-ink shadow-lift">
                <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                  {selectedCategory?.name ?? "Categoría"}
                </p>
                <p className="mt-2 line-clamp-3 break-words text-body font-medium leading-snug">
                  {form.description || "Describe aquí lo que necesitas resolver…"}
                </p>
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-meta text-ink-2">
                  <span>CP {form.postal_code || "00000"}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {form.budget ? `$${form.budget} MXN` : "Presupuesto abierto"}
                  </span>
                </p>
                {form.address ? (
                  <p className="mt-1 break-words text-meta text-ink-2">
                    {form.address}
                  </p>
                ) : null}
              </div>

              <ol className="mt-7 space-y-3 text-body text-white/85">
                {[
                  "Publicas y los profesionales de tu zona la ven.",
                  "Recibes propuestas y cotizaciones para comparar.",
                  "Eliges, asignas y al cerrar califican mutuamente.",
                ].map((text, index) => (
                  <li key={text} className="flex items-start gap-2.5">
                    <CheckIcon size={16} className="mt-1 shrink-0 text-mint" />
                    <span>
                      <span className="mr-1.5 font-mono text-white/60">
                        0{index + 1}
                      </span>
                      {text}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="mt-7 border-t border-white/20 pt-4 text-meta text-white/70">
                Pago directo entre las partes · Verificación INE/RFC
              </p>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
