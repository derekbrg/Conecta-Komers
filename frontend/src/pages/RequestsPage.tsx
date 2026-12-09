import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { Category, Paginated, ServiceRequest } from "../api/types";
import { Button } from "../components/Button";

const statusLabels: Record<string, string> = {
  pending: "Pendiente",
  active: "Activa",
  assigned: "Asignada",
  cancelled: "Cancelada",
};

export function RequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params: Record<string, string> = {};
    if (category) params.category = category;
    if (postalCode) params.postal_code = postalCode;
    const [requestsResponse, categoriesResponse] = await Promise.all([
      api.get<Paginated<ServiceRequest>>("/requests/", { params }),
      api.get<Paginated<Category>>("/categories/"),
    ]);
    setRequests(requestsResponse.data.results);
    setCategories(categoriesResponse.data.results);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-xl font-semibold">Solicitudes</h1>
        <Link to="/requests/new">
          <Button>Nueva solicitud</Button>
        </Link>
      </div>

      <form
        className="mb-5 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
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
            className="field"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          Filtrar
        </Button>
      </form>

      {loading ? <p className="text-sm text-slate-500">Cargando…</p> : null}
      {!loading && requests.length === 0 ? (
        <p className="text-sm text-slate-500">No hay solicitudes.</p>
      ) : null}

      <ul className="space-y-3">
        {requests.map((request) => (
          <li key={request.id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                to={`/requests/${request.id}`}
                className="font-medium text-brand-700"
              >
                {request.description}
              </Link>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                {statusLabels[request.status] ?? request.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              CP {request.postal_code} · {request.client_email}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
