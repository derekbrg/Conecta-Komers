import { motion, useReducedMotion } from "motion/react";
import { Logo } from "./Logo";
import { EASE_OUT } from "./motion/tokens";

/**
 * Loader de marca para procesos con espera (login, logout, alta de sesion):
 * logo CK respirando + barra indeterminada violeta. A pantalla completa
 * con backdrop difuminado; respeta prefers-reduced-motion.
 */
export function BrandedLoader({ label = "Cargando…" }: { label?: string }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-label={label}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-6 bg-canvas/95 px-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2, ease: EASE_OUT }}
    >
      <motion.span
        aria-hidden="true"
        animate={
          reduced
            ? { opacity: 1, scale: 1 }
            : { opacity: [1, 0.55, 1], scale: [1, 1.05, 1] }
        }
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Logo height={54} />
      </motion.span>

      <span
        aria-hidden="true"
        className="relative block h-1.5 w-44 overflow-hidden rounded-pill bg-violet-soft"
      >
        <motion.span
          className="absolute inset-y-0 left-0 w-1/3 rounded-pill bg-violet"
          animate={reduced ? { x: "100%" } : { x: ["-110%", "330%"] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 1.15, repeat: Infinity, ease: EASE_OUT }
          }
        />
      </span>

      <p className="text-meta font-semibold uppercase tracking-[0.18em] text-ink-2">
        {label}
      </p>
    </motion.div>
  );
}
