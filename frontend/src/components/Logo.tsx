import logoUrl from "../assets/logo_1-ConectaKomers.png";

type LogoVariant = "ink" | "inverse" | "violet" | "mono";

const COLORS: Record<LogoVariant, string> = {
  ink: "rgb(var(--c-ink))",
  inverse: "#F5F2EC",
  violet: "rgb(var(--c-violet))",
  mono: "rgb(var(--c-ink))",
};

interface LogoProps {
  variant?: LogoVariant;
  height?: number;
  className?: string;
}

const RATIO = 3; // el PNG mide 2172 x 724

/**
 * Logo recoloreado con CSS mask sobre el PNG blanco.
 * La variante a dos tonos (punto menta) requiere SVG y queda pendiente de aprobacion.
 */
export function Logo({ variant = "ink", height = 36, className = "" }: LogoProps) {
  const color = COLORS[variant];
  const mask = `url(${logoUrl})`;
  return (
    <span
      role="img"
      aria-label="Conecta Komers"
      className={className}
      style={{
        display: "inline-block",
        height,
        width: height * RATIO,
        backgroundColor: color,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
      }}
    />
  );
}
