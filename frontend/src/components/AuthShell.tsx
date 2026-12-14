import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import bricklayerImage from "../assets/landing/bricklayer.webp";
import painterImage from "../assets/landing/painter.webp";
import { EditorialImage } from "./landing/EditorialImage";
import { Logo } from "./Logo";
import { EASE_OUT } from "./motion/tokens";
import { VerificationBadge } from "./VerificationBadge";

type PanelTone = "violet" | "ink";

/**
 * Shell de autenticación con la filosofia editorial de la landing:
 * imagen a sangre completa con overlay, eyebrow en mayusculas,
 * titular grande con tracking apretado y reveals escalonados.
 * La columna de formulario reutiliza los tokens del sistema.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  eyebrow = "Marketplace de oficios · México",
  panelTitle = "Oficios verificados, cerca de ti.",
  panelBody = "Publica lo que necesitas, recibe postulaciones y cierra con calificación mutua.",
  panelTone = "violet",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  eyebrow?: string;
  panelTitle?: string;
  panelBody?: string;
  panelTone?: PanelTone;
}) {
  const reduced = useReducedMotion();
  const isInk = panelTone === "ink";

  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduced ? 0 : 0.6,
      delay: reduced ? 0 : delay,
      ease: EASE_OUT,
    },
  });

  return (
    <div className="mx-auto mt-2 grid max-w-6xl overflow-hidden rounded-sheet bg-surface shadow-lift md:mt-8 lg:grid-cols-[0.98fr_1.02fr]">
      <aside
        className={`relative hidden min-h-[560px] flex-col overflow-hidden text-white md:flex ${
          isInk ? "bg-ink" : "bg-violet-deep"
        }`}
      >
        <EditorialImage
          src={isInk ? painterImage : bricklayerImage}
          alt=""
          width={isInk ? 933 : 1400}
          height={isInk ? 1400 : 934}
          loading="eager"
          parallax={20}
          className="absolute inset-0"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            isInk
              ? "bg-gradient-to-t from-black/90 via-black/55 to-black/35"
              : "bg-gradient-to-t from-black/85 via-violet-deep/55 to-violet-deep/25"
          }`}
        />

        <div className="relative z-10 flex h-full flex-1 flex-col justify-between gap-10 p-8 lg:p-10">
          <motion.div {...rise(0.05)}>
            <Logo variant="inverse" height={36} />
          </motion.div>

          <div key={panelTitle}>
            <motion.p
              className="text-meta font-semibold uppercase tracking-[0.18em] text-white/80"
              {...rise(0.12)}
            >
              Marketplace de oficios · México
            </motion.p>
            <motion.p
              className="mt-4 max-w-[15ch] text-[2.55rem] font-semibold leading-[1.06] tracking-[-0.03em] text-white"
              {...rise(0.2)}
            >
              {panelTitle}
            </motion.p>
            <motion.div
              className="mt-6 h-px w-24 bg-violet"
              aria-hidden="true"
              {...rise(0.3)}
            />
            <motion.p
              className="mt-5 max-w-md text-lead text-white/85"
              {...rise(0.36)}
            >
              {panelBody}
            </motion.p>
            <motion.div className="mt-6" {...rise(0.44)}>
              <VerificationBadge />
            </motion.div>
          </div>

          <motion.div
            className="flex items-center justify-between gap-4 border-t border-white/20 pt-4 text-meta text-white/70"
            {...rise(0.52)}
          >
            <span>Conecta Komers · México</span>
            <span>Calificaciones mutuas 1–5</span>
          </motion.div>
        </div>
      </aside>

      <div className="flex flex-col p-6 sm:p-10">
        <div className="mx-auto w-full max-w-md lg:py-4">
          <motion.p
            className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong"
            {...rise(0.05)}
          >
            {eyebrow}
          </motion.p>
          <motion.h1
            className="mt-3 text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[2.6rem]"
            {...rise(0.12)}
          >
            {title}
          </motion.h1>
          <motion.p className="mt-3 text-lead text-ink-2" {...rise(0.2)}>
            {subtitle}
          </motion.p>
          <motion.div
            className="mt-6 h-px w-24 bg-violet"
            aria-hidden="true"
            {...rise(0.26)}
          />
          <motion.div className="mt-8" {...rise(0.32)}>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
