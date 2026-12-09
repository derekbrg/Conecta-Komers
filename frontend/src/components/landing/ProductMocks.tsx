import { CheckIcon } from "../CheckIcon";
import { StatusDot } from "../StatusDot";

function ExampleBadge() {
  return (
    <span className="rounded-pill bg-violet-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-strong">
      Ejemplo
    </span>
  );
}

export function RequestMock() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="text-meta font-semibold uppercase tracking-wide text-ink-2">
          Plomería
        </span>
        <ExampleBadge />
      </div>
      <p className="mt-2 font-display text-title text-ink">Reparación de fuga</p>
      <p className="mt-1 text-meta text-ink-2">
        <span className="font-mono">CP 06000</span> · Centro
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-input border border-line px-3 py-2 text-meta text-ink-2">
          Presupuesto: $1,500
        </div>
        <div className="rounded-input border border-line px-3 py-2 text-meta text-ink-2">
          Fuga en la cocina
        </div>
      </div>
      <div className="mt-3 rounded-pill bg-action px-4 py-2 text-center text-meta font-semibold text-white">
        Publicar solicitud
      </div>
    </div>
  );
}

export function ProposalsMock() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-meta font-semibold uppercase tracking-wide text-ink-2">
          Propuestas
        </p>
        <ExampleBadge />
      </div>
      <div className="mt-3 rounded-card border border-line p-3">
        <div className="flex items-center justify-between">
          <span className="text-meta font-semibold text-ink">
            Profesional verificado
          </span>
          <span className="font-display text-title text-ink">$1,250</span>
        </div>
        <p className="text-meta text-ink-2">Incluye material</p>
        <div className="mt-2 rounded-pill bg-action px-3 py-1.5 text-center text-[11px] font-semibold text-white">
          Aceptar y asignar
        </div>
      </div>
      <div className="mt-2 rounded-card border border-line p-3">
        <div className="flex items-center justify-between">
          <span className="text-meta text-ink-2">Otra propuesta</span>
          <span className="text-meta text-ink">$1,400</span>
        </div>
      </div>
    </div>
  );
}

export function AssignedMock() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-meta font-semibold uppercase tracking-wide text-ink-2">
          Servicio
        </p>
        <StatusDot status="assigned" />
      </div>
      <p className="mt-2 font-display text-title text-ink">Servicio asignado</p>
      <div className="mt-2 flex items-center gap-2 rounded-card bg-mint-soft p-3 text-meta text-ink">
        <CheckIcon size={14} />
        Profesional asignado para el trabajo
      </div>
      <div className="mt-3 rounded-pill bg-action px-4 py-2 text-center text-meta font-semibold text-white">
        Marcar completado
      </div>
    </div>
  );
}

export function RatingMock() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-meta font-semibold uppercase tracking-wide text-ink-2">
          Cierre
        </p>
        <ExampleBadge />
      </div>
      <p className="mt-2 font-display text-title text-ink">Califica el servicio</p>
      <p className="text-meta text-ink-2">Ambas partes califican de 1 a 5.</p>
      <div className="mt-3 flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <span
            key={value}
            className={`flex h-8 w-8 items-center justify-center rounded-pill text-meta font-semibold ${
              value <= 4
                ? "bg-action text-white"
                : "bg-violet-soft text-violet-strong"
            }`}
          >
            {value}
          </span>
        ))}
      </div>
      <div className="mt-3 rounded-pill bg-action px-4 py-2 text-center text-meta font-semibold text-white">
        Enviar calificación
      </div>
    </div>
  );
}
