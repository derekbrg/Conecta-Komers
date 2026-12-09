import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { VerificationBadge } from "./VerificationBadge";

type PanelTone = "violet" | "ink";

export function AuthShell({
  title,
  subtitle,
  children,
  panelTitle = "Oficios verificados, cerca de ti.",
  panelBody = "Publica lo que necesitas, recibe postulaciones y cierra con calificación mutua.",
  panelTone = "violet",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  panelTitle?: string;
  panelBody?: string;
  panelTone?: PanelTone;
}) {
  const toneClass = panelTone === "ink" ? "bg-ink" : "bg-violet-deep";

  return (
    <div className="animate-enter mx-auto mt-4 grid max-w-4xl overflow-hidden rounded-sheet bg-surface shadow-card md:mt-10 md:grid-cols-2">
      <aside
        className={`hidden flex-col justify-between p-8 text-white transition-colors duration-300 md:flex ${toneClass}`}
      >
        <Logo variant="inverse" height={26} />
        <div key={panelTitle} className="animate-enter">
          <p className="font-display text-[2.25rem] leading-[2.5rem] text-white">
            {panelTitle}
          </p>
          <p className="mt-3 text-body text-white/80">{panelBody}</p>
          <div className="mt-6">
            <VerificationBadge />
          </div>
        </div>
        <p className="text-meta text-white/70">Conecta Komers · México</p>
      </aside>

      <div className="p-6 sm:p-8">
        <h1 className="mb-1 font-display text-title text-ink">{title}</h1>
        <p className="mb-6 text-body text-ink-2">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
