import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Reveal } from "../Reveal";

export type ProcessStep = {
  number: string;
  title: string;
  body: string;
  mock: ReactNode;
};

function StepConnector({
  progress,
  index,
  count,
  reduced,
}: {
  progress: MotionValue<number>;
  index: number;
  count: number;
  reduced: boolean | null;
}) {
  const start = index / count;
  const end = (index + 1) / count;
  const scaleY = useTransform(progress, [start, end], [0, 1], {
    clamp: true,
  });

  return (
    <div
      className="absolute -bottom-2 left-[19px] top-12 hidden w-px sm:block"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-line" />
      <motion.div
        className="absolute inset-0 origin-top bg-violet"
        style={{ scaleY: reduced ? 1 : scaleY }}
      />
    </div>
  );
}

/**
 * Scroll-linked: el progreso de la linea y la etapa activa dependen
 * de la posicion de la seccion, sin secuestrar el scroll.
 */
export function ProcessNarrative({ steps }: { steps: ProcessStep[] }) {
  const reduced = useReducedMotion();
  const stepsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stepsRef,
    // vh (no %): desactiva la ViewTimeline nativa y usa el seguimiento JS.
    offset: ["start 72vh", "end 62vh"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.45,
  });

  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = stepRefs.current;
    if (elements.length === 0 || elements.some((element) => !element)) return;

    const observer = new IntersectionObserver(
      () => {
        const focusLine = window.innerHeight * 0.45;
        let best = 0;
        let bestDistance = Infinity;

        stepRefs.current.forEach((element, index) => {
          if (!element) return;
          const rect = element.getBoundingClientRect();
          const distance = Math.abs(
            rect.top + rect.height / 2 - focusLine,
          );
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });

        setActive(best);
      },
      { rootMargin: "-30% 0px -40% 0px", threshold: [0, 0.2, 0.5, 0.8] },
    );

    elements.forEach((element) => {
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [steps.length]);

  return (
    <div ref={stepsRef} className="relative mt-12">
      <div className="space-y-14 sm:space-y-20">
        {steps.map((step, index) => {
          const isActive = active === index;
          const isDone = active > index;

          return (
            <div
              key={step.number}
              ref={(element) => {
                stepRefs.current[index] = element;
              }}
              className="relative sm:pl-20"
            >
              <Reveal
                variant="fade"
                className="absolute left-0 top-2 z-10 hidden sm:block"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-pill border text-meta font-semibold transition-colors duration-300 ${
                    isActive || isDone
                      ? "border-action bg-action text-white"
                      : "border-line bg-surface text-ink-2"
                  } ${
                    isActive
                      ? "shadow-[0_0_0_5px_rgb(var(--c-violet)/0.22)]"
                      : ""
                  }`}
                  aria-hidden="true"
                >
                  {step.number}
                </span>
              </Reveal>

              {index < steps.length - 1 ? (
                <StepConnector
                  progress={smoothProgress}
                  index={index}
                  count={steps.length}
                  reduced={reduced}
                />
              ) : null}

              <div className="grid items-center gap-8 lg:grid-cols-2">
                <Reveal
                  variant={index % 2 === 0 ? "right" : "left"}
                  className={index % 2 === 1 ? "lg:order-2" : ""}
                >
                  <Reveal variant="fade" className="sm:hidden">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-pill border text-meta font-semibold transition-colors duration-300 ${
                        isActive || isDone
                          ? "border-action bg-action text-white"
                          : "border-line bg-surface text-ink-2"
                      }`}
                      aria-hidden="true"
                    >
                      {step.number}
                    </span>
                  </Reveal>
                  <h3 className="mt-3 font-display text-[1.8rem] leading-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-md text-lead text-ink-2">
                    {step.body}
                  </p>
                </Reveal>

                <Reveal
                  variant={index % 2 === 0 ? "left" : "right"}
                  delay={0.12}
                  className={index % 2 === 1 ? "lg:order-1" : ""}
                >
                  <motion.div
                    animate={
                      reduced
                        ? undefined
                        : {
                            scale: isActive ? 1 : 0.985,
                            opacity: isActive ? 1 : 0.8,
                          }
                    }
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    {step.mock}
                  </motion.div>
                </Reveal>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
