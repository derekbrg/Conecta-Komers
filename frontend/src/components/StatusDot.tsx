const STATUS: Record<string, { label: string; dot: string }> = {
  pending: { label: "Pendiente", dot: "bg-warning" },
  active: { label: "Activa", dot: "bg-violet" },
  assigned: { label: "Asignada", dot: "bg-ink" },
  cancelled: { label: "Cancelada", dot: "bg-danger" },
  accepted: { label: "Aceptada", dot: "bg-mint" },
  rejected: { label: "Rechazada", dot: "bg-danger" },
  withdrawn: { label: "Retirada", dot: "bg-ink-2" },
  completed: { label: "Completado", dot: "bg-mint" },
};

export function StatusDot({ status }: { status: string }) {
  const item = STATUS[status] ?? { label: status, dot: "bg-ink-2" };
  return (
    <span className="inline-flex items-center gap-2 text-meta text-ink-2">
      <span
        className={`h-2 w-2 rounded-pill ${item.dot}`}
        aria-hidden="true"
      />
      <span>{item.label}</span>
    </span>
  );
}
