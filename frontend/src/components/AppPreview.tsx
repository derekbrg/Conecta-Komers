import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { StatusDot } from "./StatusDot";
import { VerificationBadge } from "./VerificationBadge";

const STEP_LABELS = ["Publicada", "Propuestas", "Asignada", "Calificada"];

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setReduced(query.matches);
    query.addEventListener?.("change", handler);
    return () => query.removeEventListener?.("change", handler);
  }, []);

  return reduced;
}

export function AppPreview({
  forcedStep,
  showControls = true,
}: {
  forcedStep?: number;
  showControls?: boolean;
} = {}) {
  const [internalStep, setInternalStep] = useState(0);
  const step = forcedStep ?? internalStep;
  const reduced = useReducedMotion();
  const isTest = import.meta.env.MODE === "test";

  useEffect(() => {
    if (forcedStep !== undefined || reduced || isTest) return;
    const timer = setInterval(
      () => setInternalStep((current) => (current + 1) % STEP_LABELS.length),
      3200,
    );
    return () => clearInterval(timer);
  }, [forcedStep, reduced, isTest]);

  return (
    <div className="relative mx-auto w-full max-w-[330px]">
      <div
        className="pointer-events-none absolute -inset-8 rounded-pill bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative rounded-[2.6rem] border border-white/15 bg-ink p-2 shadow-2xl">
        <div className="overflow-hidden rounded-[2.1rem] bg-canvas">
          <div className="flex items-center justify-between bg-violet-deep px-4 py-2 text-[10px] font-medium text-white/80">
            <span>9:41</span>
            <span>Conecta Komers</span>
            <span>● ● ●</span>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <Logo variant="ink" height={16} />
              <span className="text-[10px] text-ink-2">Solicitud</span>
            </div>

            <div className="flex items-center">
              {STEP_LABELS.map((label, index) => (
                <div key={label} className="flex flex-1 items-center last:flex-none">
                  <span
                    className={`h-2.5 w-2.5 rounded-pill transition-colors duration-500 ${
                      index <= step ? "bg-violet" : "bg-violet-soft"
                    }`}
                  />
                  {index < STEP_LABELS.length - 1 ? (
                    <span
                      className={`mx-1 h-0.5 flex-1 rounded-pill transition-colors duration-500 ${
                        index < step ? "bg-violet" : "bg-violet-soft"
                      }`}
                    />
                  ) : null}
                </div>
              ))}
            </div>
            <p className="text-[10px] font-semibold text-violet-strong">
              Etapa {step + 1}: {STEP_LABELS[step]}
            </p>

            <div className="rounded-card bg-surface p-3 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-wide text-ink-2">
                  Plomería
                </span>
                <StatusDot status={step >= 2 ? "assigned" : "pending"} />
              </div>
              <p className="mt-1 text-[13px] font-semibold leading-tight text-ink">
                Fuga de agua en la cocina
              </p>
              <p className="text-[10px] text-ink-2">
                <span className="font-mono">CP 06000</span> · Centro
              </p>
            </div>

            <div key={step} className="animate-enter space-y-2">
              {step === 0 ? (
                <div className="rounded-card border border-dashed border-line p-3 text-[10px] text-ink-2">
                  Esperando postulaciones…
                </div>
              ) : null}

              {step === 1 ? (
                <>
                  <div className="rounded-card border border-line bg-surface p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-ink">
                        Propuesta
                      </span>
                      <span className="text-[10px] font-semibold text-ink">
                        $1,250
                      </span>
                    </div>
                    <p className="text-[9px] text-ink-2">Incluye material</p>
                    <div className="mt-2 rounded-pill bg-action px-3 py-1 text-center text-[10px] font-semibold text-white">
                      Asignar servicio
                    </div>
                  </div>
                  <div className="rounded-card border border-line bg-surface p-2 text-[9px] text-ink-2">
                    Otra propuesta · $1,400
                  </div>
                </>
              ) : null}

              {step === 2 ? (
                <div className="rounded-card bg-mint-soft p-3">
                  <VerificationBadge label="Trabajador asignado" />
                  <p className="mt-2 text-[10px] font-semibold text-ink">
                    Servicio en curso
                  </p>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="rounded-card bg-surface p-3">
                  <p className="text-[10px] font-semibold text-ink">
                    Califica el servicio
                  </p>
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <span
                        key={value}
                        className="flex h-5 w-5 items-center justify-center rounded-pill bg-violet-soft text-[9px] font-semibold text-violet-strong"
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {showControls ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          {STEP_LABELS.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setInternalStep(index)}
              aria-label={`Ver paso ${index + 1}: ${label}`}
              aria-pressed={index === step}
              className={`h-2.5 rounded-pill transition-all ${
                index === step
                  ? "w-6 bg-white"
                  : "w-2.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
