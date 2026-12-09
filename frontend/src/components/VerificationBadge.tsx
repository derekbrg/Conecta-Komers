export function VerificationBadge({
  label = "Trabajador verificado",
}: {
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-pill border border-mint bg-mint-soft px-3 py-1 text-meta font-medium text-ink">
      <svg
        width="14"
        height="14"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 10.5l3.5 3.5L16 5.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </span>
  );
}
