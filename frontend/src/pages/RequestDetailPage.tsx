import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import type { Bid, Paginated, ServiceRequest } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

const statusLabels: Record<string, string> = {
  pending: "Pendiente",
  active: "Activa",
  assigned: "Asignada",
  cancelled: "Cancelada",
  accepted: "Aceptada",
  rejected: "Rechazada",
  withdrawn: "Retirada",
};

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!id) return;
    const [requestResponse, bidsResponse] = await Promise.all([
      api.get<ServiceRequest>(`/requests/${id}/`),
      api.get<Paginated<Bid>>("/bids/", { params: { request: id } }),
    ]);
    setRequest(requestResponse.data);
    setBids(bidsResponse.data.results);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function submitBid(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/bids/", {
        request: id,
        price,
        offer_description: description,
      });
      setPrice("");
      setDescription("");
      await load();
    } catch {
      setError("No se pudo enviar la postulación (¿ya tienes un servicio activo?).");
    }
  }

  async function acceptBid(bidId: string) {
    setError("");
    try {
      await api.post(`/bids/${bidId}/accept/`);
      await load();
    } catch {
      setError("No se pudo aceptar la postulación.");
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Cargando…</p>;
  if (!request) return <p className="text-sm text-slate-500">No encontrada.</p>;

  const isOwner = user?.id === request.client;
  const canBid =
    user?.rol === "trabajador" &&
    (request.status === "pending" || request.status === "active");

  return (
    <section className="space-y-5">
      <div className="card">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">{request.description}</h1>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">
            {statusLabels[request.status] ?? request.status}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {request.address} · CP {request.postal_code}
        </p>
        <p className="text-sm text-slate-600">Cliente: {request.client_email}</p>
        {request.budget ? (
          <p className="text-sm text-slate-600">Presupuesto: ${request.budget}</p>
        ) : null}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="card">
        <h2 className="mb-3 text-lg font-semibold">Postulaciones</h2>
        {bids.length === 0 ? (
          <p className="text-sm text-slate-500">Aún no hay postulaciones.</p>
        ) : (
          <ul className="space-y-3">
            {bids.map((bid) => (
              <li
                key={bid.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {bid.worker_email} · ${bid.price}
                  </p>
                  <p className="text-xs text-slate-500">
                    {bid.offer_description}
                  </p>
                  <p className="text-xs text-slate-400">
                    {statusLabels[bid.status] ?? bid.status}
                  </p>
                </div>
                {isOwner && bid.status === "pending" ? (
                  <Button onClick={() => acceptBid(bid.id)}>Aceptar</Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      {canBid ? (
        <form className="card" onSubmit={submitBid}>
          <h2 className="mb-3 text-lg font-semibold">Enviar postulación</h2>
          <Input
            label="Precio"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <Input
            label="Descripción de la oferta"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <Button type="submit">Enviar</Button>
        </form>
      ) : null}
    </section>
  );
}
