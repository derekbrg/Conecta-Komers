import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import type { User } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { isOnboardingPending } from "../auth/onboarding";
import { BrandedLoader } from "./BrandedLoader";
import { Button, ButtonLink } from "./Button";
import { Logo } from "./Logo";
import { MobileMenu } from "./landing/MobileMenu";
import { EASE_OUT } from "./motion/tokens";
import { ThemeToggle } from "./ThemeToggle";

const navBase =
  "inline-flex min-h-[44px] items-center gap-2 rounded-pill px-4 text-meta font-semibold";

function linkClass({ isActive }: { isActive: boolean }) {
  return `${navBase} ${
    isActive
      ? "bg-violet-soft text-violet-strong"
      : "text-ink-2 hover:bg-violet-soft/60"
  }`;
}

function Icon({
  name,
}: {
  name: "home" | "plus" | "shield" | "exit" | "user";
}) {
  const paths: Record<string, ReactNode> = {
    home: <path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6H10v6H5a1 1 0 01-1-1z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    shield: <path d="M12 3l7 3v6c0 4-3 7-7 8-4-1-7-4-7-8V6z" />,
    exit: <path d="M15 4h3a1 1 0 011 1v14a1 1 0 01-1 1h-3M10 8l-4 4 4 4M6 12h9" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0114 0" />
      </>
    ),
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const LANDING_LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#profesionales", label: "Para profesionales" },
  { href: "#confianza", label: "Confianza" },
];

const SECTION_IDS = LANDING_LINKS.map((link) => link.href.slice(1));

function useActiveLandingSection(enabled: boolean) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return;

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      () => {
        const focusLine = window.innerHeight * 0.4;
        let current = "";

        elements.forEach((element) => {
          const rect = element.getBoundingClientRect();
          if (rect.top <= focusLine && rect.bottom >= focusLine) {
            current = element.id;
          }
        });

        setActive(current);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [enabled]);

  return [active, setActive] as const;
}

const ROL_LABELS: Record<string, string> = {
  cliente: "Cliente",
  trabajador: "Trabajador",
  admin: "Administrador",
};

function RoleBadge({
  user,
  className = "",
}: {
  user: User;
  className?: string;
}) {
  const pending = isOnboardingPending(user);
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-pill px-3 py-1 text-meta font-semibold ${pending ? "bg-warning/15 text-warning" : "bg-violet-soft text-violet-strong"} ${className}`}
    >
      {pending ? "Perfil incompleto" : (ROL_LABELS[user.rol] ?? user.rol)}
    </span>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout, loading, busyLabel } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";
  const isLanding = location.pathname === "/" && !user;
  const [activeSection, setActiveSection] = useActiveLandingSection(
    isLanding && !loading,
  );

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 12);
  });

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const initial = user?.email?.charAt(0).toUpperCase() ?? "";

  return (
    <div className="min-h-screen overflow-x-clip">
      <AnimatePresence>
        {busyLabel ? <BrandedLoader key="auth-loader" label={busyLabel} /> : null}
      </AnimatePresence>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-action focus:bg-action focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>

      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? "border-line bg-canvas/95 shadow-[0_10px_28px_rgba(32,33,38,0.07)]"
            : "border-line/70 bg-canvas/85"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-2 sm:px-6">
          <motion.div
            initial={reduced || !isLanding ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.45, ease: EASE_OUT }}
          >
            <NavLink to={user ? "/requests" : "/"} aria-label="Conecta Komers">
              <Logo variant="ink" height={58} />
            </NavLink>
          </motion.div>

          <motion.div
            className="flex justify-center"
            initial={reduced || !isLanding ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduced ? 0 : 0.5,
              delay: reduced ? 0 : 0.1,
              ease: EASE_OUT,
            }}
          >
            {user ? (
              <>
                <RoleBadge user={user} className="md:hidden" />
                <nav className="hidden items-center gap-1 md:flex">
                <NavLink to="/requests" className={linkClass} end>
                  Inicio
                </NavLink>
                {user.rol === "cliente" ? (
                  <NavLink to="/requests/new" className={linkClass}>
                    Publicar
                  </NavLink>
                ) : null}
                {user.rol === "admin" ? (
                  <NavLink to="/admin" className={linkClass}>
                    Administración
                  </NavLink>
                ) : null}
                </nav>
              </>
            ) : isLanding ? (
              <nav className="hidden items-center gap-7 md:flex" aria-label="Secciones">
                {LANDING_LINKS.map((link) => {
                  const section = link.href.slice(1);
                  const active = activeSection === section;

                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setActiveSection(section)}
                      aria-current={active ? "location" : undefined}
                      className={`relative text-meta font-medium transition-colors duration-200 ${
                        active ? "text-ink" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      {link.label}
                      {active ? (
                        <motion.span
                          layoutId="landing-nav-active"
                          className="absolute inset-x-0 -bottom-1.5 h-px bg-violet"
                          transition={{
                            duration: reduced ? 0 : 0.3,
                            ease: EASE_OUT,
                          }}
                        />
                      ) : null}
                    </a>
                  );
                })}
              </nav>
            ) : null}
          </motion.div>

          <motion.div
            className="flex items-center justify-end gap-2"
            initial={reduced || !isLanding ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.5,
              delay: reduced ? 0 : 0.18,
              ease: EASE_OUT,
            }}
          >
            {isLanding ? <ThemeToggle /> : null}

            {user ? (
              <>
                <RoleBadge user={user} className="hidden md:inline-flex" />
                <Link
                  to="/profile"
                  aria-label="Tu perfil"
                  title="Tu perfil"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-action text-body font-bold text-white transition-transform duration-200 hover:scale-105"
                >
                  <span aria-hidden="true">
                    {initial || (user.first_name?.charAt(0).toUpperCase() ?? "")}
                  </span>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                  className="hidden md:inline-flex"
                >
                  Salir
                </Button>
              </>
            ) : isLanding ? (
              <>
                <ButtonLink
                  to="/login"
                  variant="secondary"
                  size="sm"
                  className="hidden sm:inline-flex"
                >
                  Iniciar sesión
                </ButtonLink>
                <ButtonLink
                  to="/register?rol=cliente"
                  size="sm"
                  className="hidden sm:inline-flex"
                >
                  Publicar solicitud
                </ButtonLink>
                <MobileMenu />
              </>
            ) : !isAuthPage ? (
              <nav className="flex items-center gap-2">
                <ButtonLink
                  to="/login"
                  variant="secondary"
                  size="sm"
                  className="hidden sm:inline-flex"
                >
                  Iniciar sesión
                </ButtonLink>
                <ButtonLink to="/register" size="sm">
                  Crear cuenta
                </ButtonLink>
              </nav>
            ) : null}
          </motion.div>
        </div>
      </header>

      <main
        id="contenido"
        className={
          isLanding
            ? ""
            : "mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 md:pb-8"
        }
      >
        {children}
      </main>

      {user ? (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-2 pb-[env(safe-area-inset-bottom)] md:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around py-1">
            <NavLink
              to="/requests"
              end
              className={({ isActive }) =>
                `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-meta ${
                  isActive ? "text-violet-strong" : "text-ink-2"
                }`
              }
            >
              <Icon name="home" />
              Inicio
            </NavLink>

            {user.rol === "cliente" ? (
              <NavLink
                to="/requests/new"
                className="flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-meta text-violet-strong"
              >
                <span className="pressable flex h-11 w-11 items-center justify-center rounded-pill bg-action text-white">
                  <Icon name="plus" />
                </span>
                Publicar
              </NavLink>
            ) : user.rol === "admin" ? (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-meta ${
                    isActive ? "text-violet-strong" : "text-ink-2"
                  }`
                }
              >
                <Icon name="shield" />
                Admin
              </NavLink>
            ) : null}

            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-meta ${
                  isActive ? "text-violet-strong" : "text-ink-2"
                }`
              }
            >
              <Icon name="user" />
              Perfil
            </NavLink>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
