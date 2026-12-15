import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { Category, Paginated, Verification } from "../api/types";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { CheckIcon } from "../components/CheckIcon";
import { Skeleton } from "../components/Skeleton";
import { StatusDot } from "../components/StatusDot";

function VerificationImage({
  verificationId,
  kind,
  label,
}: {
  verificationId: string;
  kind: "front" | "back" | "selfie";
  label: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let revoke = "";
    let cancelled = false;
    api
      .get(`/verifications/${verificationId}/images/${kind}/`, {
        responseType: "blob",
      })
      .then((response) => {
        if (cancelled) return;
        revoke = URL.createObjectURL(response.data as Blob);
        setUrl(revoke);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      });
    return () => {
      cancelled = true;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [verificationId, kind]);

  return (
    <figure>
      <div className="overflow-hidden rounded-input border border-line bg-surface-soft">
        {url ? (
          <img
            src={url}
            alt={label}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center p-3">
            {missing ? (
              <span className="text-meta text-ink-2">Sin imagen</span>
            ) : (
              <Skeleton className="h-4 w-24" />
            )}
          </div>
        )}
      </div>
      <figcaption className="mt-1.5 text-meta font-medium text-ink-2">
        {label}
      </figcaption>
    </figure>
  );
}

function ScoreChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-pill bg-violet-soft px-3 py-1 font-mono text-meta font-medium text-violet-strong">
      {label}: {value}
    </span>
  );
}

export function AdminPage() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});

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
        reason:
          action === "reject"
            ? reasons[id]?.trim() || "Revisión administrativa"
            : "",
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
      <div>
        <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
          Panel · Administración
        </p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
          Administración
        </h1>
      </div>
      {error ? <p className="text-meta text-danger">{error}</p> : null}

      <Card className="rounded-sheet p-6">
        <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
          Identidad
        </p>
        <h2 className="mb-4 mt-1 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
          Verificaciones de trabajadores
        </h2>
        {verifications.length === 0 ? (
          <p className="text-body text-ink-2">Sin verificaciones pendientes.</p>
        ) : (
          <ul className="space-y-4">
            {verifications.map((verification) => (
              <li
                key={verification.id}
                className="rounded-sheet border border-line bg-surface p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 break-words text-body font-semibold text-ink">
                    {verification.worker_name || verification.worker_email}
                    <span className="ml-2 font-normal text-ink-2">
                      {verification.worker_email} · {verification.document_type}
                    </span>
                  </p>
                  <StatusDot status={verification.status} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <VerificationImage
                    verificationId={verification.id}
                    kind="front"
                    label="Anverso INE"
                  />
                  <VerificationImage
                    verificationId={verification.id}
                    kind="back"
                    label="Reverso INE"
                  />
                  <VerificationImage
                    verificationId={verification.id}
                    kind="selfie"
                    label="Selfie"
                  />
                </div>

                <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-line pt-4 text-body sm:grid-cols-2">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">Nombre extraído</dt>
                    <dd className="break-words text-right font-medium text-ink">
                      {verification.extracted_name || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">CURP</dt>
                    <dd className="break-all text-right font-mono text-meta text-ink">
                      {verification.extracted_curp || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">Clave de elector</dt>
                    <dd className="break-all text-right font-mono text-meta text-ink">
                      {verification.extracted_clave_elector || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">CIC / OCR</dt>
                    <dd className="break-all text-right font-mono text-meta text-ink">
                      {verification.extracted_cic || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">Vigencia</dt>
                    <dd className="text-right font-medium text-ink">
                      {verification.extracted_vigencia || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-2">Captura</dt>
                    <dd className="text-right font-medium text-ink">
                      {verification.capture_mode === "live"
                        ? verification.liveness_passed
                          ? "En vivo · reto superado"
                          : "En vivo · reto no completado"
                        : verification.capture_mode === "upload"
                          ? "Archivo · sin liveness"
                          : "Manual"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap gap-2">
                  <ScoreChip
                    label="OCR"
                    value={
                      verification.ocr_confidence != null
                        ? `${verification.ocr_confidence}%`
                        : "—"
                    }
                  />
                  <ScoreChip
                    label="QR"
                    value={verification.qr_read ? "Leído" : "Sin lectura"}
                  />
                  <ScoreChip
                    label="Rostro"
                    value={
                      verification.face_match_score != null
                        ? String(verification.face_match_score)
                        : "—"
                    }
                  />
                  {verification.status === "verified" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-mint-soft px-3 py-1 text-meta font-semibold text-ink">
                      <CheckIcon size={14} className="text-violet-strong" />
                      Aprobada
                    </span>
                  ) : null}
                </div>

                {verification.status === "pending" ? (
                  <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label
                        className="label"
                        htmlFor={`reject-reason-${verification.id}`}
                      >
                        Motivo de rechazo (opcional)
                      </label>
                      <input
                        id={`reject-reason-${verification.id}`}
                        className="field"
                        value={reasons[verification.id] ?? ""}
                        onChange={(event) =>
                          setReasons((prev) => ({
                            ...prev,
                            [verification.id]: event.target.value,
                          }))
                        }
                        placeholder="Ej. INE ilegible"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1 sm:flex-none"
                        onClick={() => review(verification.id, "approve")}
                      >
                        Aprobar
                      </Button>
                      <Button
                        variant="danger"
                        className="flex-1 sm:flex-none"
                        onClick={() => review(verification.id, "reject")}
                      >
                        Rechazar
                      </Button>
                    </div>
                  </div>
                ) : verification.rejection_reason ? (
                  <p className="mt-4 text-meta text-danger">
                    Rechazo: {verification.rejection_reason}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="rounded-sheet p-6">
        <h2 className="mb-3 font-display text-title text-ink">Categorías</h2>
        <form
          className="mb-4 flex flex-wrap items-end gap-2"
          onSubmit={createCategory}
        >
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
