import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Category, Paginated, ServiceRequest } from "../api/types";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { Skeleton } from "../components/Skeleton";
import { StatusDot } from "../components/StatusDot";
import { Toast } from "../components/Toast";

export function RequestsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(
    (location.state as { toast?: string } | null)?.toast ?? null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: Record<string, string> = {};
      if (category) params.category = category;
      if (postalCode) params.postal_code = postalCode;
      if (status) params.status = status;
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
  }, [category, postalCode, status]);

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

  return (
    <section className="animate-enter">
      {toast ? <Toast message={toast} onClose={() => setToast(null)} /> : null}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-meta font-semibold uppercase tracking-wide text-violet-strong">
            Tu espacio
          </p>
          <h1 className="font-display text-display text-ink">Solicitudes</h1>
        </div>
        <Link to="/requests/new">
          <Button>Nueva solicitud</Button>
        </Link>
      </div>

      {!loading && !error ? (
        <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          <Card className="bg-violet-soft/70">
            <p className="text-meta text-ink-2">Solicitudes</p>
            <p className="font-display text-display text-violet-strong">
              {requests.length}
            </p>
          </Card>
          <Card>
            <p className="text-meta text-ink-2">Categorías</p>
            <p className="font-display text-display text-ink">
              {categories.length}
            </p>
          </Card>
          <Card className="hidden md:block">
            <p className="text-meta text-ink-2">Pendientes</p>
            <p className="font-display text-display text-ink">
              {requests.filter((item) => item.status === "pending").length}
            </p>
          </Card>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="md:sticky md:top-24 md:self-start">
          <Card>
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                load();
              }}
            >
              <div>
                <label className="label" htmlFor="filter-category">
                  Categoría
                </label>
                <select
                  id="filter-category"
                  className="field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Todas</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="filter-cp">
                  Código postal
                </label>
                <input
                  id="filter-cp"
                  className="field font-mono"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="filter-status">
                  Estado
                </label>
                <select
                  id="filter-status"
                  className="field"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">Todos</option>
                  <option value="pending">Pendiente</option>
                  <option value="active">Activa</option>
                  <option value="assigned">Asignada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Filtrar
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setCategory("");
                    setPostalCode("");
                    setStatus("");
                  }}
                >
                  Limpiar
                </Button>
              </div>
            </form>
          </Card>
        </aside>

        <div className="min-w-0">
          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-live="polite">
              {[0, 1, 2].map((index) => (
                <Card key={index}>
                  <Skeleton className="mb-3 h-4 w-28" />
                  <Skeleton className="mb-2 h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </Card>
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : requests.length === 0 ? (
            <EmptyState
              title="Aún no hay solicitudes en tu zona"
              description="Publica la primera y recibe postulaciones de trabajadores verificados."
              action={
                <Link to="/requests/new">
                  <Button>Nueva solicitud</Button>
                </Link>
              }
            />
          ) : (
            <ul className="stagger space-y-3">
              {requests.map((request) => (
                <li key={request.id}>
                  <Card className="lift">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-meta font-semibold uppercase tracking-wide text-ink-2">
                        {categoryName(request.category)}
                      </span>
                      <StatusDot status={request.status} />
                    </div>
                    <Link
                      to={`/requests/${request.id}`}
                      className="mt-1 block break-words font-display text-title text-ink hover:text-violet-strong"
                    >
                      {request.description}
                    </Link>
                    <p className="mt-1 break-words text-meta text-ink-2">
                      <span className="font-mono">CP {request.postal_code}</span>
                      {" · "}
                      {request.client_email}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-meta text-ink-2">
                        {new Date(request.created_at).toLocaleDateString("es-MX", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                      <Link
                        to={`/requests/${request.id}`}
                        className="text-meta font-medium text-violet-strong hover:underline"
                      >
                        Ver solicitud
                      </Link>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
