import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Category, Paginated, ServiceRequest } from "../api/types";
import { Button, ButtonLink } from "../components/Button";
import { Card } from "../components/Card";
import { Dropdown } from "../components/Dropdown";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { Reveal, StaggerList, StaggerListItem } from "../components/Reveal";
import { Skeleton } from "../components/Skeleton";
import { StatusDot } from "../components/StatusDot";
import { Toast } from "../components/Toast";

interface Filters {
  category: string;
  postalCode: string;
  status: string;
  search: string;
  ordering: string;
}

const EMPTY_FILTERS: Filters = {
  category: "",
  postalCode: "",
  status: "",
  search: "",
  ordering: "-created_at",
};

const ORDER_LABELS: Record<string, string> = {
  "-created_at": "Recientes primero",
  created_at: "Antiguas primero",
  "-budget": "Presupuesto: mayor a menor",
  budget: "Presupuesto: menor a mayor",
};

function formatBudget(value: string | null): string {
  if (!value) return "Presupuesto abierto";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `$${amount.toLocaleString("es-MX", { maximumFractionDigits: 0 })} MXN`
    : `$${value} MXN`;
}

function FilterField({
  step,
  label,
  htmlFor,
  children,
}: {
  step: string;
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        <span className="mr-2 font-mono text-violet-strong">{step}</span>
        {label}
      </label>
      {children}
    </div>
  );
}

export function RequestsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(
    (location.state as { toast?: string } | null)?.toast ?? null,
  );

  const load = useCallback(
    async (active: Filters = filters) => {
      setLoading(true);
      setError("");
      try {
        const params: Record<string, string> = {};
        if (active.search.trim()) params.search = active.search.trim();
        if (active.category) params.category = active.category;
        if (active.postalCode) params.postal_code = active.postalCode;
        if (active.status) params.status = active.status;
        if (active.ordering && active.ordering !== "-created_at")
          params.ordering = active.ordering;
        const [requestsResponse, categoriesResponse] = await Promise.all([
          api.get<Paginated<ServiceRequest>>("/requests/", { params }),
          api.get<Paginated<Category>>("/categories/"),
        ]);
        setRequests(requestsResponse.data.results);
        setCategories(categoriesResponse.data.results);
      } catch {
        setError("No pudimos cargar las solicitudes.");
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (toast) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryName = (id: string) =>
    categories.find((item) => item.id === id)?.name ?? "Sin categoría";

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    load(EMPTY_FILTERS);
  }

  const activeFilterCount =
    [filters.search, filters.category, filters.postalCode, filters.status].filter(
      (value) => value.trim() !== "",
    ).length + (filters.ordering !== "-created_at" ? 1 : 0);

  return (
    <section>
      {toast ? <Toast message={toast} onClose={() => setToast(null)} /> : null}

      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
              Tu espacio · Solicitudes
            </p>
            <h1 className="mt-3 text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem]">
              Todo comienza con una conexión.
            </h1>
            <p className="mt-3 max-w-xl text-lead text-ink-2">
              Revisa las solicitudes, filtra por zona y categoría, y entra al
              detalle para ver las propuestas.
            </p>
            <div className="mt-5 h-px w-24 bg-violet" aria-hidden="true" />
          </div>
          <ButtonLink to="/requests/new" arrow className="w-full sm:w-auto">
            Nueva solicitud
          </ButtonLink>
        </div>
      </Reveal>

      {!loading && !error ? (
        <Reveal delay={0.08}>
          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
            <Card className="rounded-sheet bg-violet-soft/70 p-4 shadow-none sm:p-5">
              <p className="truncate text-meta font-medium text-ink-2">
                Solicitudes
              </p>
              <p className="mt-1 font-display text-[1.5rem] leading-none text-violet-strong sm:text-[2rem]">
                {requests.length}
              </p>
            </Card>
            <Card className="rounded-sheet p-4 shadow-none sm:p-5">
              <p className="truncate text-meta font-medium text-ink-2">
                Categorías
              </p>
              <p className="mt-1 font-display text-[1.5rem] leading-none text-ink sm:text-[2rem]">
                {categories.length}
              </p>
            </Card>
            <Card className="rounded-sheet p-4 shadow-none sm:p-5">
              <p className="truncate text-meta font-medium text-ink-2">
                Pendientes
              </p>
              <p className="mt-1 font-display text-[1.5rem] leading-none text-ink sm:text-[2rem]">
                {requests.filter((item) => item.status === "pending").length}
              </p>
            </Card>
          </div>
        </Reveal>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <Reveal variant="right" delay={0.1}>
          <aside className="md:sticky md:top-24 md:self-start">
            <Card className="rounded-sheet p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                  Filtrar y ordenar
                </p>
                <div className="flex items-center gap-2">
                  {activeFilterCount > 0 ? (
                    <span className="rounded-pill bg-violet-soft px-2.5 py-0.5 font-mono text-meta font-semibold text-violet-strong">
                      {activeFilterCount}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center gap-1 text-meta font-semibold text-violet-strong lg:hidden"
                    aria-expanded={filtersOpen}
                    onClick={() => setFiltersOpen((open) => !open)}
                  >
                    {filtersOpen ? "Ocultar" : "Mostrar"}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        filtersOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </div>
              </div>
              <p className="mt-1 text-meta text-ink-2 lg:hidden" aria-live="polite">
                {activeFilterCount > 0
                  ? `${activeFilterCount} filtros activos · ${ORDER_LABELS[filters.ordering]}`
                  : "Texto, categoría, zona y estado"}
              </p>
              <form
                className={`${filtersOpen ? "block" : "hidden"} mt-5 space-y-5 lg:block`}
                onSubmit={(event) => {
                  event.preventDefault();
                  load();
                  setFiltersOpen(false);
                }}
              >
                <FilterField step="01" label="Buscar" htmlFor="filter-search">
                  <input
                    id="filter-search"
                    className="field"
                    type="search"
                    placeholder="Descripción, dirección, cliente…"
                    value={filters.search}
                    onChange={(e) => updateFilter("search", e.target.value)}
                  />
                </FilterField>
                <Dropdown
                  id="filter-category"
                  step="02"
                  label="Categoría"
                  value={filters.category}
                  options={[
                    { value: "", label: "Todas" },
                    ...categories.map((item) => ({
                      value: item.id,
                      label: item.name,
                    })),
                  ]}
                  onChange={(value) => updateFilter("category", value)}
                />
                <FilterField
                  step="03"
                  label="Código postal"
                  htmlFor="filter-cp"
                >
                  <input
                    id="filter-cp"
                    className="field font-mono"
                    inputMode="numeric"
                    placeholder="06000"
                    value={filters.postalCode}
                    onChange={(e) => updateFilter("postalCode", e.target.value)}
                  />
                </FilterField>
                <Dropdown
                  id="filter-status"
                  step="04"
                  label="Estado"
                  value={filters.status}
                  options={[
                    { value: "", label: "Todos" },
                    { value: "pending", label: "Pendiente" },
                    { value: "active", label: "Activa" },
                    { value: "assigned", label: "Asignada" },
                    { value: "cancelled", label: "Cancelada" },
                  ]}
                  onChange={(value) => updateFilter("status", value)}
                />
                <Dropdown
                  id="filter-ordering"
                  step="05"
                  label="Ordenar por"
                  value={filters.ordering}
                  options={Object.entries(ORDER_LABELS).map(
                    ([value, label]) => ({ value, label }),
                  )}
                  onChange={(value) => updateFilter("ordering", value)}
                />
                <div className="flex gap-2 border-t border-line pt-5">
                  <Button type="submit" arrow className="flex-1">
                    Filtrar
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={clearFilters}
                  >
                    Limpiar
                  </Button>
                </div>
              </form>
            </Card>
          </aside>
        </Reveal>

        <div className="min-w-0">
          {!loading && !error ? (
            <p className="mb-4 font-mono text-meta text-ink-2" aria-live="polite">
              {requests.length}{" "}
              {requests.length === 1 ? "resultado" : "resultados"} ·{" "}
              {ORDER_LABELS[filters.ordering] ?? ORDER_LABELS["-created_at"]}
            </p>
          ) : null}

          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-live="polite">
              {[0, 1, 2].map((index) => (
                <Card key={index} className="rounded-sheet">
                  <Skeleton className="mb-3 h-4 w-28" />
                  <Skeleton className="mb-2 h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </Card>
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={() => load()} />
          ) : requests.length === 0 ? (
            <EmptyState
              title="Aún no hay solicitudes en tu zona"
              description="Publica la primera y recibe postulaciones de trabajadores verificados."
              action={
                <ButtonLink to="/requests/new" arrow>
                  Nueva solicitud
                </ButtonLink>
              }
            />
          ) : (
            <StaggerList className="space-y-4" stagger={0.08}>
              {requests.map((request) => (
                <StaggerListItem key={request.id}>
                  <Card className="landing-card group rounded-sheet p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                        {categoryName(request.category)}
                      </span>
                      <StatusDot status={request.status} />
                    </div>
                    <Link
                      to={`/requests/${request.id}`}
                      className="mt-2 block break-words text-[1.35rem] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors hover:text-violet-strong"
                    >
                      {request.description}
                    </Link>
                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-meta text-ink-2">
                      <span>CP {request.postal_code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBudget(request.budget)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(request.created_at).toLocaleDateString(
                          "es-MX",
                          { day: "2-digit", month: "short", year: "numeric" },
                        )}
                      </span>
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
                      <span className="min-w-0 truncate text-meta text-ink-2">
                        {request.client_email}
                      </span>
                      <Link
                        to={`/requests/${request.id}`}
                        className="inline-flex shrink-0 items-center gap-1.5 text-meta font-semibold text-violet-strong underline-offset-4 hover:underline"
                      >
                        Ver solicitud
                        <span className="landing-arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </div>
                  </Card>
                </StaggerListItem>
              ))}
            </StaggerList>
          )}
        </div>
      </div>
    </section>
  );
}
