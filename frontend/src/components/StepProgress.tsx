import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "./motion/tokens";

/**
 * Progreso por pasos: segmentos que se llenan con animacion y
 * etiqueta del paso actual. Los pasos ya completados son clicables
 * para regresar (sin perder lo capturado).
 */
export function StepProgress({
  steps,
  current,
  onStepClick,
}: {
  steps: string[];
  current: number;
  onStepClick?: (index: number) => void;
}) {
  const reduced = useReducedMotion();
  const percent = Math.round(((current + 1) / steps.length) * 100);

  return (
    <div aria-label="Progreso del formulario">
      <div className="flex gap-1.5 sm:gap-2">
        {steps.map((label, index) => {
          const filled = index <= current;
          const bar = (
            <span className="block h-1.5 flex-1 overflow-hidden rounded-pill bg-violet-soft sm:h-2">
              <motion.span
                className="block h-full rounded-pill bg-violet"
                initial={false}
                animate={{ width: filled ? "100%" : "0%" }}
                transition={{
                  duration: reduced ? 0 : 0.35,
                  ease: EASE_OUT,
                }}
              />
            </span>
          );
          return index < current && onStepClick ? (
            <button
              key={label}
              type="button"
              className="min-h-[24px] flex-1"
              aria-label={`Ir al paso ${index + 1}: ${label}`}
              onClick={() => onStepClick(index)}
            >
              {bar}
            </button>
          ) : (
            <span
              key={label}
              aria-current={index === current ? "step" : undefined}
              className="flex flex-1 items-center"
            >
              {bar}
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <p className="text-meta font-semibold text-ink">
          Paso {current + 1} de {steps.length}:{" "}
          <span className="text-violet-strong">{steps[current]}</span>
        </p>
        <p className="font-mono text-meta text-ink-2">{percent}%</p>
      </div>
    </div>
  );
}
