import { useEffect, useRef, useState, type RefObject } from "react";

function supportsIntersectionObserver() {
  return (
    typeof window !== "undefined" &&
    typeof IntersectionObserver !== "undefined"
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Dispara una sola vez cuando el elemento entra en el viewport.
 * Sin fallback por tiempo: un timeout haria que las secciones de abajo
 * terminaran su animacion antes de que el usuario llegue a ellas.
 */
export function useOnceInView<T extends HTMLElement>({
  threshold = 0.14,
  rootMargin = "0px 0px -8% 0px",
  targetRef,
}: {
  threshold?: number;
  rootMargin?: string;
  targetRef?: RefObject<T | null>;
} = {}) {
  const localRef = useRef<T>(null);
  const ref = targetRef ?? localRef;
  const [inView, setInView] = useState(
    () => !supportsIntersectionObserver() || prefersReducedMotion(),
  );

  useEffect(() => {
    const element = ref.current;

    if (!element || !supportsIntersectionObserver() || prefersReducedMotion()) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return { ref, inView };
}
