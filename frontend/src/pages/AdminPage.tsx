import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { Category, Paginated } from "../api/types";
import { Button } from "../components/Button";

interface Verification {
  id: string;
  worker_email: string;
  document_type: string;
  status: string;
}

export function AdminPage() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [verificationsResponse, categoriesResponse] = await Promise.all([
      api.get<Paginated<Verification>>("/verifications/"),
      api.get<Paginated<Category>>("/categories/"),
    ]);
    setVerifications(verificationsResponse.data.results);
    setCategories(categoriesResponse.data.results);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function review(id: string, action: "approve" | "reject") {
    setError("");
    try {
      await api.post(`/verifications/${id}/${action}/`, { reason: "Revisión administrativa" });
      await load();
    } catch {
      setError("No se pudo procesar la verificación.");
    }
  }

  async function createCategory(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");
    try {
      await api.post("/categories/", { name: name.trim() });
      setName("");
      await load();
    } catch {
      setError("No se pudo crear la categoría.");
    }
  }

  return (
    <section className="space-y-6">
      <h1 className="text-xl font-semibold">Administración</h1>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="card">
        <h2 className="mb-3 text-lg font-semibold">Verificaciones</h2>
        {verifications.length === 0 ? (
          <p className="text-sm text-slate-500">Sin verificaciones pendientes.</p>
        ) : (
          <ul className="space-y-3">
            {verifications.map((verification) => (
              <li
                key={verification.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 p-3"
              >
                <span className="text-sm">
                  {verification.worker_email} · {verification.document_type} ·{" "}
                  {verification.status}
                </span>
                <div className="flex gap-2">
                  <Button onClick={() => review(verification.id, "approve")}>
                    Aprobar
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => review(verification.id, "reject")}
                  >
                    Rechazar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2 className="mb-3 text-lg font-semibold">Categorías</h2>
        <form className="mb-4 flex flex-wrap items-end gap-2" onSubmit={createCategory}>
          <div>
            <label className="label" htmlFor="category-name">
              Nueva categoría
            </label>
            <input
              id="category-name"
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit">Agregar</Button>
        </form>
        <ul className="list-disc pl-5 text-sm text-slate-600">
          {categories.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
