import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useOnceInView } from "../motion/useOnceInView";
import { EASE_OUT } from "../motion/tokens";

/**
 * Imagen editorial:
 * - entrada con mascara clip-path + escala interna 1.08 -> 1
 * - parallax scroll-linked suavizado con spring (no listener manual)
 * - escala de seguridad 1.10 para que el parallax nunca descubra bordes
 */
export function EditorialImage({
  src,
  alt,
  width,
  height,
  className = "",
  imageClassName = "",
  loading = "lazy",
  parallax = 24,
  reveal = true,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imageClassName?: string;
  loading?: "eager" | "lazy";
  parallax?: number;
  reveal?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { inView } = useOnceInView<HTMLDivElement>({ targetRef: frameRef });

  // Los offsets en vh evitan la ViewTimeline nativa (que en algunos
  // navegadores queda congelada) y fuerzan el seguimiento JS de Motion.
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start 100vh", "end 0vh"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [-parallax, parallax]);
  const smoothY = useSpring(rawY, {
    stiffness: 120,
    damping: 30,
    mass: 0.35,
  });

  const visible = inView || Boolean(reduced);
  const hasParallax = !reduced && parallax > 0;
  const hiddenClip = "inset(0% 0% 100% 0%)";
  const visibleClip = "inset(0% 0% 0% 0%)";

  return (
    <div ref={frameRef} className={`overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-0"
        initial={
          reduced || !reveal ? false : { clipPath: hiddenClip, opacity: 1 }
        }
        animate={
          visible
            ? { clipPath: visibleClip, opacity: 1 }
            : { clipPath: hiddenClip, opacity: 1 }
        }
        transition={{ duration: reduced ? 0 : 0.85, ease: EASE_OUT }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            y: hasParallax ? smoothY : 0,
            scale: hasParallax ? 1.1 : 1,
            willChange: hasParallax ? "transform" : "auto",
          }}
        >
          <motion.img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={loading}
            initial={reduced || !reveal ? false : { scale: 1.08 }}
            animate={{ scale: visible ? 1 : 1.08 }}
            transition={{ duration: reduced ? 0 : 0.9, ease: EASE_OUT }}
            className={`h-full w-full object-cover ${imageClassName}`}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
