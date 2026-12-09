import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"
          stroke="#7656D6"
          strokeWidth="1.6"
        />
        <circle cx="12" cy="10" r="2.4" fill="#55C9B0" />
      </svg>
      <p className="font-display text-title text-ink">{title}</p>
      {description ? <p className="text-body text-ink-2">{description}</p> : null}
      {action}
    </div>
  );
}
