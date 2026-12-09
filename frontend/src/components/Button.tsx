import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

type Variant = "primary" | "secondary" | "danger" | "inverse" | "ghost";
type Size = "sm" | "md";

const styles: Record<Variant, string> = {
  primary: "bg-action text-white hover:bg-action-hover",
  secondary:
    "border border-line bg-surface text-ink hover:bg-canvas active:bg-violet-soft",
  danger: "bg-danger text-white hover:opacity-90",
  inverse: "bg-white text-action hover:bg-white/90",
  ghost: "border border-white/40 text-white hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "min-h-[38px] px-3 text-meta",
  md: "min-h-[44px] px-4 py-2.5 text-body",
};

const base =
  "btn-interactive inline-flex items-center justify-center gap-2 rounded-action font-medium";

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="btn-arrow shrink-0"
      aria-hidden="true"
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  arrow?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  arrow = false,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${base} disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="animate-spin"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="3"
          />
          <path
            d="M21 12a9 9 0 00-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ) : null}
      {children}
      {arrow ? <Arrow /> : null}
    </button>
  );
}

interface ButtonLinkProps extends Omit<LinkProps, "children"> {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children?: ReactNode;
}

/** CTA de navegacion: un enlace real, sin anidar un boton dentro de un ancla. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  arrow = false,
  className = "",
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={`${base} ${styles[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
      {arrow ? <Arrow /> : null}
    </Link>
  );
}
