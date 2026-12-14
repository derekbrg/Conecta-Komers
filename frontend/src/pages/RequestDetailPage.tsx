import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import type {
  Bid,
  Paginated,
  Rating,
  Service,
  ServiceRequest,
} from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { CheckIcon } from "../components/CheckIcon";
import { ErrorState } from "../components/ErrorState";
import { Input } from "../components/Input";
import { StaggerList, StaggerListItem } from "../components/Reveal";
import { StatusDot } from "../components/StatusDot";

const STAGES = ["Publicada", "Propuestas", "Asignada", "Completada", "Calificada"];

function Stepper({ current }: { current: number }) {
  return (
    <div aria-label="Etapas del servicio">
      <div className="flex items-center">
        {STAGES.map((label, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-pill text-meta font-bold transition-colors duration-500 ${
                  done || active
                    ? "bg-action text-white"
                    : "bg-violet-soft text-violet-strong"
                } ${active ? "stage-active" : ""}`}
              >
                {done ? <CheckIcon size={14} /> : index + 1}
              </span>
              {index < STAGES.length - 1 ? (
                <span className="mx-1 h-1 flex-1 overflow-hidden rounded-pill bg-violet-soft">
                  <span
                    className="block h-full rounded-pill bg-violet transition-all duration-500"
                    style={{ width: index < current ? "100%" : "0%" }}
                  />
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-meta font-semibold text-ink">
          Etapa {current + 1}: {STAGES[current]}
        </p>
        <p className="hidden text-meta text-ink-2 sm:block">
          {STAGES.join(" → ")}
        </p>
      </div>
    </div>
  );
}

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [service, setService] = useState<Service | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [acting, setActing] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [offer, setOffer] = useState("");
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const [requestResponse, bidsResponse, servicesResponse, ratingsResponse] =
        await Promise.all([
          api.get<ServiceRequest>(`/requests/${id}/`),
          api.get<Paginated<Bid>>("/bids/", { params: { request: id } }),
          api.get<Paginated<Service>>("/services/"),
          api.get<Paginated<Rating>>("/ratings/"),
        ]);
      const found =
        servicesResponse.data.results.find((item) => item.request === id) ?? null;
      setRequest(requestResponse.data);
      setBids(bidsResponse.data.results);
      setService(found);
      setRatings(
        found
          ? ratingsResponse.data.results.filter((item) => item.service === found.id)
          : [],
      );
    } catch {
      setError("No pudimos cargar la solicitud.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const stage = useMemo(() => {
    if (service?.status === "completed" && ratings.length >= 2) return 4;
    if (service?.status === "completed") return 3;
    if (service) return 2;
    if (bids.length > 0) return 1;
    return 0;
  }, [service, ratings.length, bids.length]);

  const isClient = !!user && request?.client === user.id;
  const myBid = bids.find((bid) => bid.worker === user?.id);
  const serviceActive = service?.status === "assigned";
  const serviceCompleted = service?.status === "completed";
  const myRating = ratings.find((item) => item.rater === user?.id);
  const counterpartId =
    service && user
      ? user.id === request?.client
        ? service.worker
        : request?.client
      : null;

  const canBid =
    user?.rol === "trabajador" &&
    !service &&
    !myBid &&
    (request?.status === "pending" || request?.status === "active");

  async function act(key: string, action: () => Promise<unknown>) {
    setActing(key);
    setActionError("");
    try {
      await action();
      await load();
    } catch {
      setActionError("No se pudo completar la acción.");
    } finally {
      setActing(null);
    }
  }

  function guidance() {
    if (!request) return { title: "", body: "" };
    if (request.status === "cancelled") {
      return {
        title: "Solicitud cancelada",
        body: "Esta solicitud ya no admite más acciones.",
      };
    }
    if (serviceCompleted) {
      if (ratings.length >= 2) {
        return {
          title: "Servicio cerrado",
          body: "Ambas calificaciones están registradas. El ciclo terminó.",
        };
      }
      if (myRating) {
        return {
          title: "Calificación enviada",
          body: "Esperando la calificación de la contraparte.",
        };
      }
      return {
        title: "Califica el servicio",
        body: "El servicio está completado. Califica a la contraparte de 1 a 5.",
      };
    }
    if (service) {
      return isClient
        ? {
            title: "Servicio asignado",
            body: `Trabajador: ${service.worker_email}. Puede marcarlo completado al terminar.`,
          }
        : {
            title: "Tienes un servicio activo",
            body: "Márcalo completado cuando termines el trabajo.",
          };
    }
    if (bids.length > 0) {
      return isClient
        ? {
            title: `${bids.length} ${bids.length === 1 ? "propuesta" : "propuestas"}`,
            body: "Elige una postulación para asignar el servicio.",
          }
        : {
            title: "Hay propuestas",
            body: "Puedes enviar tu postulación con una cotización.",
          };
    }
    return isClient
      ? {
          title: "Solicitud publicada",
          body: "Esperando postulaciones de trabajadores.",
        }
      : {
          title: "Aún no hay propuestas",
          body: "Puedes ser el primero en postularte.",
        };
  }

  function submitBid(event: FormEvent) {
    event.preventDefault();
    act("bid", () =>
      api.post("/bids/", {
        request: id,
        price,
        offer_description: offer,
      }),
    ).then(() => {
      setPrice("");
      setOffer("");
    });
  }

  function submitRating(event: FormEvent) {
    event.preventDefault();
    if (!service || !counterpartId) return;
    act("rate", () =>
      api.post("/ratings/", {
        service: service.id,
        rated_user: counterpartId,
        score,
        comment,
      }),
    ).then(() => setComment(""));
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-48" />
        <div className="skeleton h-32" />
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!request) return <p className="text-body text-ink-2">No encontrada.</p>;

  const info = guidance();
  const serviceLabel =
    service?.status === "assigned"
      ? "Asignado"
      : service?.status === "completed"
        ? "Completado"
        : service?.status === "cancelled"
          ? "Cancelado"
          : null;

  return (
    <section className="animate-enter space-y-5">
      <Link
        to="/requests"
        className="inline-flex items-center gap-1.5 text-meta font-semibold text-violet-strong underline-offset-4 hover:underline"
      >
        <span aria-hidden="true">←</span> Todas las solicitudes
      </Link>

      <Card className="rounded-sheet p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
            {request.status === "cancelled" ? "Cancelada" : "Solicitud"}
          </span>
          <StatusDot status={request.status} />
        </div>
        <h1 className="mt-3 max-w-3xl text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
          {request.description}
        </h1>
        <div className="mt-5 h-px w-24 bg-violet" aria-hidden="true" />

        <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
              Dirección
            </dt>
            <dd className="mt-1 break-words text-body text-ink">
              {request.address}
            </dd>
          </div>
          <div>
            <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
              Código postal
            </dt>
            <dd className="mt-1 font-mono text-body text-ink">
              {request.postal_code}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
              Cliente
            </dt>
            <dd className="mt-1 break-all text-body text-ink">
              {request.client_email}
            </dd>
          </div>
          <div>
            <dt className="text-meta font-medium uppercase tracking-wide text-ink-2">
              Presupuesto
            </dt>
            <dd className="mt-1 font-mono text-body text-ink">
              {request.budget ? `$${request.budget} MXN` : "Abierto"}
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          <Stepper current={stage} />
        </div>
      </Card>

      <div
        key={stage}
        role="status"
        className="animate-enter rounded-sheet border border-violet/30 bg-violet-soft/60 p-5"
      >
        <p className="font-display text-title text-ink">{info.title}</p>
        <p className="mt-1 text-body text-ink-2">{info.body}</p>
      </div>

      {actionError ? (
        <p
          role="alert"
          className="rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
        >
          {actionError}
        </p>
      ) : null}

      <Card className="rounded-sheet p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
              Propuestas
            </p>
            <h2 className="mt-1 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
              Postulaciones
            </h2>
          </div>
          <span className="rounded-pill bg-violet-soft px-3 py-1 text-meta font-semibold text-violet-strong">
            {bids.length}
          </span>
        </div>
        {bids.length === 0 ? (
          <p className="text-body text-ink-2">Aún no hay postulaciones.</p>
        ) : (
          <StaggerList className="space-y-3" stagger={0.08}>
            {bids.map((bid) => {
              const isAccepted = bid.status === "accepted";
              return (
                <StaggerListItem
                  key={bid.id}
                  className={`rounded-sheet border p-5 transition ${
                    isAccepted
                      ? "border-mint bg-mint-soft/40"
                      : "border-line bg-surface"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words text-body font-semibold text-ink">
                          {bid.worker_email}
                        </p>
                        <StatusDot status={bid.status} />
                      </div>
                      <p className="mt-1 font-display text-[1.75rem] leading-none text-ink">
                        ${bid.price}
                      </p>
                      <p className="mt-1 break-words text-meta text-ink-2">
                        {bid.offer_description}
                      </p>
                    </div>
                    {isClient && bid.status === "pending" && !service ? (
                      <Button
                        className="w-full sm:w-auto"
                        loading={acting === `accept-${bid.id}`}
                        onClick={() =>
                          act(`accept-${bid.id}`, () =>
                            api.post(`/bids/${bid.id}/accept/`),
                          )
                        }
                      >
                        Aceptar y asignar
                      </Button>
                    ) : null}
                    {isAccepted ? (
                      <span className="rounded-pill bg-mint px-3 py-1 text-meta font-semibold text-ink">
                        Asignada
                      </span>
                    ) : null}
                  </div>
                </StaggerListItem>
              );
            })}
          </StaggerList>
        )}
      </Card>

      {canBid ? (
        <Card className="rounded-sheet p-6">
          <form onSubmit={submitBid}>
            <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
              Tu propuesta
            </p>
            <h2 className="mt-1 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
              Enviar postulación
            </h2>
            <p className="mb-4 mt-1 text-body text-ink-2">
              Propón un precio y explica qué incluye tu oferta.
            </p>
            <Input
              label="Precio"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
            />
            <Input
              label="Descripción de la oferta"
              value={offer}
              onChange={(event) => setOffer(event.target.value)}
              required
            />
            <Button
              type="submit"
              loading={acting === "bid"}
              arrow
              className="w-full sm:w-auto"
            >
              {acting === "bid" ? "Enviando…" : "Enviar postulación"}
            </Button>
          </form>
        </Card>
      ) : null}

      {service ? (
        <Card className="rounded-sheet p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-meta font-semibold uppercase tracking-wide text-ink-2">
                Servicio
              </p>
              <p className="font-display text-title text-ink">{serviceLabel}</p>
              <p className="mt-1 break-words text-meta text-ink-2">
                {service.worker_email} · {service.client_email}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isClient && serviceActive ? (
                <Button
                  variant="danger"
                  className="w-full sm:w-auto"
                  loading={acting === "cancel"}
                  onClick={() =>
                    act("cancel", () =>
                      api.post(`/services/${service.id}/cancel/`),
                    )
                  }
                >
                  Cancelar servicio
                </Button>
              ) : null}
              {user?.id === service.worker && serviceActive ? (
                <Button
                  className="w-full sm:w-auto"
                  loading={acting === "complete"}
                  onClick={() =>
                    act("complete", () =>
                      api.post(`/services/${service.id}/complete/`),
                    )
                  }
                >
                  Marcar completado
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {serviceCompleted ? (
        <Card className="rounded-sheet p-6">
          <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
            Cierre del servicio
          </p>
          <h2 className="mb-1 mt-1 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
            Calificación
          </h2>
          {ratings.length >= 2 ? (
            <p className="text-body text-ink-2">
              Servicio cerrado con ambas calificaciones.
            </p>
          ) : myRating ? (
            <p className="text-body text-ink-2">
              Ya calificaste este servicio. Esperando la calificación de la
              contraparte.
            </p>
          ) : (
            <form onSubmit={submitRating}>
              <p className="mb-3 text-meta text-ink-2">
                Califica a la contraparte de 1 a 5.
              </p>
              <div
                className="mb-4 flex gap-2"
                role="radiogroup"
                aria-label="Calificación"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={score === value}
                    onClick={() => setScore(value)}
                    className={`h-11 w-11 rounded-pill border text-body font-semibold transition ${
                      score === value
                        ? "border-action bg-action text-white"
                        : "border-line bg-surface text-ink-2 hover:bg-violet-soft"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <Input
                label="Comentario (opcional)"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <Button
                type="submit"
                loading={acting === "rate"}
                arrow
                className="w-full sm:w-auto"
              >
                Enviar calificación
              </Button>
            </form>
          )}
        </Card>
      ) : null}
    </section>
  );
}
