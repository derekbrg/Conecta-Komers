import {
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import type { ReactNode } from "react";
import { useOnceInView } from "./motion/useOnceInView";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION } from "./motion/tokens";

export type RevealVariant =
  | "up"
  | "down"
  | "left"
  | "right"
  | "scale"
  | "fade";

const hiddenByVariant: Record<RevealVariant, Record<string, number>> = {
  up: { opacity: 0, y: REVEAL_DISTANCE },
  down: { opacity: 0, y: -32 },
  left: { opacity: 0, x: -48 },
  right: { opacity: 0, x: 48 },
  scale: { opacity: 0, scale: 0.95, y: 24 },
  fade: { opacity: 0 },
};

const visible = { opacity: 1, x: 0, y: 0, scale: 1 };

/**
 * Scroll-triggered: el elemento se revela una sola vez cuando entra.
 * No usa whileInView para poder respetar el fallback sin observador.
 */
export function Reveal({
  children,
  className = "",
  variant = "up",
  delay = 0,
  duration = REVEAL_DURATION,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useOnceInView<HTMLDivElement>();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? false : hiddenByVariant[variant]}
      animate={inView || reduced ? visible : hiddenByVariant[variant]}
      transition={{
        duration: reduced ? 0 : duration,
        ease: EASE_OUT,
        delay: reduced ? 0 : delay,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Contenedor de stagger real: cada StaggerItem entra 120 ms despues
 * del anterior. El retraso lo calcula Motion, no nth-child.
 */
export function StaggerGroup({
  children,
  className = "",
  stagger = 0.12,
  delay = 0.04,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useOnceInView<HTMLDivElement>();

  const container: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduced ? 0 : stagger,
        delayChildren: reduced ? 0 : delay,
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView || reduced ? "show" : "hidden"}
      variants={container}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  variant = "up",
  duration = 0.7,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  duration?: number;
}) {
  const reduced = useReducedMotion();

  const item: Variants = {
    hidden: reduced ? { opacity: 1 } : hiddenByVariant[variant],
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: reduced ? 0 : duration,
        ease: EASE_OUT,
      },
    },
  };

  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}

/** Misma secuencia que StaggerGroup, pero mantiene una lista semantica. */
export function StaggerList({
  children,
  className = "",
  stagger = 0.12,
  delay = 0.04,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, inView } = useOnceInView<HTMLUListElement>();

  const container: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduced ? 0 : stagger,
        delayChildren: reduced ? 0 : delay,
      },
    },
  };

  return (
    <motion.ul
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView || reduced ? "show" : "hidden"}
      variants={container}
    >
      {children}
    </motion.ul>
  );
}

export function StaggerListItem({
  children,
  className = "",
  variant = "up",
  duration = 0.6,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  duration?: number;
}) {
  const reduced = useReducedMotion();

  const item: Variants = {
    hidden: reduced ? { opacity: 1 } : hiddenByVariant[variant],
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: reduced ? 0 : duration,
        ease: EASE_OUT,
      },
    },
  };

  return (
    <motion.li className={className} variants={item}>
      {children}
    </motion.li>
  );
}
