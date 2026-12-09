import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { Category, Paginated } from "../api/types";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { StatusDot } from "../components/StatusDot";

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
      await api.post(`/verifications/${id}/${action}/`, {
        reason: "Revisión administrativa",
      });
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
      <h1 className="font-display text-title text-ink">Administración</h1>
      {error ? <p className="text-meta text-danger">{error}</p> : null}

      <Card>
        <h2 className="mb-3 font-display text-title text-ink">Verificaciones</h2>
        {verifications.length === 0 ? (
          <p className="text-body text-ink-2">Sin verificaciones pendientes.</p>
        ) : (
          <ul className="space-y-3">
            {verifications.map((verification) => (
              <li
                key={verification.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-action border border-line p-3"
              >
                <span className="min-w-0 break-words text-body text-ink">
                  {verification.worker_email} · {verification.document_type}
                  <span className="ml-2 inline-block">
                    <StatusDot status={verification.status} />
                  </span>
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
      </Card>

      <Card>
        <h2 className="mb-3 font-display text-title text-ink">Categorías</h2>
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
        <ul className="list-disc pl-5 text-body text-ink-2">
          {categories.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
