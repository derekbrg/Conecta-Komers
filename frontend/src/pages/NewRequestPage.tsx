import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Category, Paginated } from "../api/types";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function NewRequestPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    category: "",
    description: "",
    address: "",
    postal_code: "",
    budget: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<Paginated<Category>>("/categories/")
      .then((response) => setCategories(response.data.results));
  }, []);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/requests/", {
        category: form.category,
        description: form.description,
        address: form.address,
        postal_code: form.postal_code,
        budget: form.budget || null,
      });
      navigate("/requests", {
        replace: true,
        state: { toast: "Solicitud publicada" },
      });
    } catch {
      setError("No se pudo crear la solicitud.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="card">
        <h1 className="mb-4 font-display text-title text-ink">Nueva solicitud</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="label" htmlFor="category">
              Categoría
            </label>
            <select
              id="category"
              className="field"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              required
            >
              <option value="">Selecciona…</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Descripción"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            required
          />
          <Input
            label="Dirección"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            required
          />
          <Input
            label="Código postal"
            value={form.postal_code}
            onChange={(e) => update("postal_code", e.target.value)}
            required
          />
          <Input
            label="Presupuesto (opcional)"
            value={form.budget}
            onChange={(e) => update("budget", e.target.value)}
          />
          {error ? <p className="mb-4 text-meta text-danger">{error}</p> : null}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creando…" : "Publicar solicitud"}
          </Button>
        </form>
      </div>
    </div>
  );
}
