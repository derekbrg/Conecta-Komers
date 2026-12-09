import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ButtonLink } from "../Button";
import { EASE_OUT } from "../motion/tokens";

const LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#profesionales", label: "Para profesionales" },
  { href: "#confianza", label: "Confianza" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  function close({ returnFocus = true } = {}) {
    setOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => buttonRef.current?.focus());
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => firstLinkRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="landing-mobile-menu"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => (open ? close() : setOpen(true))}
        className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-line bg-surface text-ink"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="backdrop"
            className="fixed inset-x-0 bottom-0 top-[70px] z-30 bg-ink/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: EASE_OUT }}
            onClick={() => close()}
            aria-hidden="true"
          />
        ) : null}

        {open ? (
          <motion.div
            key="menu"
            id="landing-mobile-menu"
            className="fixed inset-x-0 top-[70px] z-40 border-b border-line bg-surface p-4 shadow-card"
            initial={reduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: reduced ? 0 : 0.24, ease: EASE_OUT }}
          >
            <motion.nav
              className="flex flex-col"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: reduced ? 0 : 0.045,
                    delayChildren: reduced ? 0 : 0.05,
                  },
                },
              }}
            >
              {LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={link.href}
                  onClick={() => close({ returnFocus: false })}
                  variants={{
                    hidden: reduced
                      ? { opacity: 1 }
                      : { opacity: 0, y: 8 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: reduced ? 0 : 0.24,
                        ease: EASE_OUT,
                      },
                    },
                  }}
                  className="flex min-h-[44px] items-center border-b border-line text-body font-medium text-ink"
                >
                  {link.label}
                </motion.a>
              ))}
            </motion.nav>

            <div className="mt-4 flex flex-col gap-2">
              <ButtonLink
                to="/login"
                variant="secondary"
                className="w-full"
                onClick={() => close({ returnFocus: false })}
              >
                Iniciar sesión
              </ButtonLink>
              <ButtonLink
                to="/register?rol=cliente"
                className="w-full"
                onClick={() => close({ returnFocus: false })}
              >
                Publicar solicitud
              </ButtonLink>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
