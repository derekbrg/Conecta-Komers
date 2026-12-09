import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/** Progreso de lectura: scroll-linked, sin re-render por frame. */
export function ScrollProgress() {
  const { scrollY, scrollYLength } = useScroll();
  const reduced = useReducedMotion();

  // Se calcula desde scrollY porque scrollYProgress puede quedar ligado
  // a una ScrollTimeline nativa que no progresa en todos los motores.
  const progress = useTransform(
    [scrollY, scrollYLength],
    ([latestY, latestLength]: number[]) =>
      latestLength > 0
        ? Math.min(1, Math.max(0, latestY / latestLength))
        : 0,
  );
  const smoothProgress = useSpring(progress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
  });

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
      aria-hidden="true"
    >
      <motion.div
        className="h-full origin-left bg-violet"
        style={{ scaleX: reduced ? progress : smoothProgress }}
      />
    </div>
  );
}
