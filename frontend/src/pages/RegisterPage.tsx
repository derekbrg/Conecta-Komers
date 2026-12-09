import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    telefono: "",
    password: "",
    rol: "cliente" as "cliente" | "trabajador",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({
        email: form.email,
        telefono: form.telefono || undefined,
        password: form.password,
        rol: form.rol,
      });
      navigate("/requests", { replace: true });
    } catch {
      setError("No se pudo crear la cuenta. Revisa los datos.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-sm card">
      <h1 className="mb-1 text-xl font-semibold">Crear cuenta</h1>
      <p className="mb-6 text-sm text-slate-500">
        El teléfono es opcional, pero no puede repetirse.
      </p>
      <form onSubmit={handleSubmit}>
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          required
        />
        <Input
          label="Teléfono"
          value={form.telefono}
          onChange={(e) => update("telefono", e.target.value)}
        />
        <Input
          label="Contraseña"
          type="password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          required
        />
        <div className="mb-4">
          <label className="label" htmlFor="rol">
            Soy
          </label>
          <select
            id="rol"
            className="field"
            value={form.rol}
            onChange={(e) => update("rol", e.target.value)}
          >
            <option value="cliente">Cliente</option>
            <option value="trabajador">Trabajador</option>
          </select>
        </div>
        {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Creando…" : "Crear cuenta"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-500">
        ¿Ya tienes cuenta?{" "}
        <Link className="text-brand-600" to="/login">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
