import { useCallback, useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type {
  Bid,
  Paginated,
  Rating,
  Service,
  ServiceRequest,
  User,
  Verification,
} from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { BrandedLoader } from "../components/BrandedLoader";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { CheckIcon } from "../components/CheckIcon";
import { Dropdown } from "../components/Dropdown";
import { ErrorState } from "../components/ErrorState";
import { Input } from "../components/Input";
import { Reveal } from "../components/Reveal";
import { ThemeToggle } from "../components/ThemeToggle";

const PENDING_LABELS: Record<string, string> = {
  onboarding: "Completar tu perfil",
  nombre: "Tu nombre y apellidos",
  telefono: "Tu teléfono",
  documento_enviado: "Enviar documento INE/RFC",
  verificacion_aprobada: "Verificación aprobada",
};

const ROL_LABELS: Record<string, string> = {
  cliente: "Cliente",
  trabajador: "Trabajador",
  admin: "Administrador",
};

interface Stats {
  primary: number;
  primaryLabel: string;
  secondary: number;
  secondaryLabel: string;
  ratingsReceived: number;
  averageRating: string | null;
}

function formatDate(value?: string | null): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const reducedMotion = useReducedMotion();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<User | null>(user);
  const [form, setForm] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    email: user?.email ?? "",
    telefono: user?.telefono ?? "",
  });
  const [stats, setStats] = useState<Stats>({
    primary: 0,
    primaryLabel: "Solicitudes",
    secondary: 0,
    secondaryLabel: "Pendientes",
    ratingsReceived: 0,
    averageRating: null,
  });
  const [verification, setVerification] = useState<Verification | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [docType, setDocType] = useState("ine");
  const [docNumber, setDocNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [verifError, setVerifError] = useState("");
  const [verifSent, setVerifSent] = useState(false);
  const [sendingVerif, setSendingVerif] = useState(false);

  const loadVerification = useCallback(async (rol: string) => {
    if (rol !== "trabajador") {
      setVerification(null);
      return;
    }
    try {
      const response = await api.get<Paginated<Verification>>(
        "/verifications/",
      );
      setVerification(response.data.results[0] ?? null);
    } catch {
      setVerification(null);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const me = await api.get<User>("/users/me/");
      const current = me.data;
      setProfile(current);
      setForm({
        first_name: current.first_name ?? "",
        last_name: current.last_name ?? "",
        email: current.email ?? "",
        telefono: current.telefono ?? "",
      });

      const [requestsRes, bidsRes, servicesRes, ratingsRes] =
        await Promise.allSettled([
          api.get<Paginated<ServiceRequest>>("/requests/"),
          api.get<Paginated<Bid>>("/bids/"),
          api.get<Paginated<Service>>("/services/"),
          api.get<Paginated<Rating>>("/ratings/"),
        ]);

      const reqCount =
        requestsRes.status === "fulfilled" ? requestsRes.value.data.count : 0;
      const reqResults =
        requestsRes.status === "fulfilled"
          ? requestsRes.value.data.results
          : [];
      const bidCount =
        bidsRes.status === "fulfilled" ? bidsRes.value.data.count : 0;
      const svcResults =
        servicesRes.status === "fulfilled" ? servicesRes.value.data.results : [];
      const svcCount =
        servicesRes.status === "fulfilled" ? servicesRes.value.data.count : 0;
      const received =
        ratingsRes.status === "fulfilled"
          ? ratingsRes.value.data.results.filter(
              (item) => item.rated_user === current.id,
            )
          : [];
      const average =
        received.length > 0
          ? (received.reduce((sum, item) => sum + item.score, 0) /
              received.length)
              .toFixed(1)
              .replace(".", ",")
          : null;

      setStats(
        current.rol === "trabajador"
          ? {
              primary: bidCount,
              primaryLabel: "Postulaciones",
              secondary: svcResults.filter((s) => s.status === "completed")
                .length,
              secondaryLabel: "Completados",
              ratingsReceived: received.length,
              averageRating: average,
            }
          : current.rol === "admin"
            ? {
                primary: reqCount,
                primaryLabel: "Solicitudes",
                secondary: svcCount,
                secondaryLabel: "Servicios",
                ratingsReceived: received.length,
                averageRating: average,
              }
            : {
                primary: reqCount,
                primaryLabel: "Solicitudes",
                secondary: reqResults.filter((r) => r.status === "pending")
                  .length,
                secondaryLabel: "Pendientes",
                ratingsReceived: received.length,
                averageRating: average,
              },
      );

      await loadVerification(current.rol);
    } catch {
      setLoadError("No pudimos cargar tu perfil.");
    } finally {
      setLoading(false);
    }
  }, [loadVerification]);

  useEffect(() => {
    load();
  }, [load]);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
    setSaved(false);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSubmitting(true);
    try {
      const response = await api.patch<User>("/users/me/", {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        telefono: form.telefono.trim() || null,
      });
      setProfile(response.data);
      setSaved(true);
      await refreshUser();
    } catch {
      setError(
        "No se pudo guardar el perfil. Revisa que el email y el teléfono no estén en uso.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  async function handleSendVerification(event: FormEvent) {
    event.preventDefault();
    setVerifError("");
    setVerifSent(false);
    if (!docNumber.trim()) {
      setVerifError("Escribe el número de documento.");
      return;
    }
    setSendingVerif(true);
    try {
      const payload = new FormData();
      payload.append("document_type", docType);
      payload.append("document_number", docNumber.trim());
      if (docFile) payload.append("document_photo", docFile);
      const response = await api.post<Verification>(
        "/verifications/",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      setVerification(response.data);
      setVerifSent(true);
      setDocNumber("");
      setDocFile(null);
    } catch {
      setVerifError("No se pudo enviar la verificación. Intenta de nuevo.");
    } finally {
      setSendingVerif(false);
    }
  }

  if (loading && !profile) {
    return <BrandedLoader label="Cargando tu perfil" />;
  }
  if (loadError) {
    return <ErrorState message={loadError} onRetry={load} />;
  }
  if (!profile) return null;

  const displayName =
    `${profile.first_name} ${profile.last_name}`.trim() || "Mi perfil";
  const initial = (profile.first_name?.charAt(0) || profile.email.charAt(0)).toUpperCase();
  const isWorker = profile.rol === "trabajador";

  return (
    <section>
      <Reveal>
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <span
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-pill bg-action font-display text-[1.75rem] text-white shadow-lift sm:h-20 sm:w-20 sm:text-[2.2rem]"
          >
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
              Tu perfil · {ROL_LABELS[profile.rol] ?? profile.rol}
            </p>
            <h1 className="mt-1 break-words text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
              {displayName}
            </h1>
            <p className="mt-1 break-all text-body text-ink-2">{profile.email}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-pill bg-violet-soft px-3 py-1 text-meta font-semibold text-violet-strong">
                {ROL_LABELS[profile.rol] ?? profile.rol}
              </span>
              <span className="rounded-pill bg-mint-soft px-3 py-1 text-meta font-semibold text-ink">
                Estado: {profile.estado}
              </span>
              {profile.date_joined ? (
                <span className="font-mono text-meta text-ink-2">
                  Miembro desde {formatDate(profile.date_joined)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="mt-6 h-px w-24 bg-violet" aria-hidden="true" />
      </Reveal>

      <Reveal delay={0.05}>
        <Card className="mt-6 rounded-sheet p-5 sm:p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                Completitud
              </p>
              <h2 className="mt-1 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
                Tu perfil está al {profile.profile_completion_percent ?? 0}%
              </h2>
            </div>
            <span className="font-display text-[2rem] leading-none text-violet-strong">
              {profile.profile_completion_percent ?? 0}%
            </span>
          </div>

          <div
            className="mt-4 h-2.5 overflow-hidden rounded-pill bg-violet-soft"
            role="progressbar"
            aria-valuenow={profile.profile_completion_percent ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Completitud del perfil"
          >
            <motion.div
              className={`h-full rounded-pill ${
                (profile.profile_completion_percent ?? 0) >= 100
                  ? "bg-mint"
                  : "bg-violet"
              }`}
              initial={false}
              animate={{
                width: `${profile.profile_completion_percent ?? 0}%`,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.6 }}
            />
          </div>

          {(profile.profile_pending_items?.length ?? 0) > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {profile.profile_pending_items?.map((item) => (
                <li
                  key={item}
                  className="rounded-pill border border-line bg-surface px-3 py-1.5 text-meta font-medium text-ink-2"
                >
                  Falta: {PENDING_LABELS[item] ?? item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 flex items-center gap-2 text-meta font-semibold text-ink">
              <CheckIcon size={16} className="text-violet-strong" />
              Perfil completo
            </p>
          )}
        </Card>
      </Reveal>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal variant="left" delay={0.08}>
          <Card className="rounded-sheet p-6 sm:p-8">
            <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
              Datos personales
            </p>
            <h2 className="mt-2 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
              Edita tu información
            </h2>
            <form onSubmit={handleSave} className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nombre"
                  autoComplete="given-name"
                  value={form.first_name}
                  onChange={(e) => update("first_name", e.target.value)}
                />
                <Input
                  label="Apellidos"
                  autoComplete="family-name"
                  value={form.last_name}
                  onChange={(e) => update("last_name", e.target.value)}
                />
              </div>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
              <Input
                label="Teléfono"
                hint="Opcional y único. Solo se muestra con tu consentimiento."
                value={form.telefono}
                onChange={(e) => update("telefono", e.target.value)}
              />

              {error ? (
                <p
                  role="alert"
                  className="mb-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
                >
                  {error}
                </p>
              ) : null}
              {saved ? (
                <p
                  role="status"
                  className="mb-4 flex items-start gap-2 rounded-input border border-mint bg-mint-soft/60 px-3 py-2.5 text-meta font-medium text-ink"
                >
                  <CheckIcon size={16} className="mt-0.5 shrink-0 text-violet-strong" />
                  Perfil actualizado.
                </p>
              ) : null}

              <Button type="submit" loading={submitting} arrow className="w-full sm:w-auto">
                Guardar cambios
              </Button>
            </form>
          </Card>
        </Reveal>

        <div className="space-y-6">
          <Reveal variant="right" delay={0.14}>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <Card className="rounded-sheet bg-violet-soft/70 p-4 shadow-none sm:p-5">
                <p className="truncate text-meta font-medium text-ink-2">
                  {stats.primaryLabel}
                </p>
                <p className="mt-1 font-display text-[1.5rem] leading-none text-violet-strong sm:text-[2rem]">
                  {stats.primary}
                </p>
              </Card>
              <Card className="rounded-sheet p-4 shadow-none sm:p-5">
                <p className="truncate text-meta font-medium text-ink-2">
                  {stats.secondaryLabel}
                </p>
                <p className="mt-1 font-display text-[1.5rem] leading-none text-ink sm:text-[2rem]">
                  {stats.secondary}
                </p>
              </Card>
              <Card className="rounded-sheet p-4 shadow-none sm:p-5">
                <p className="truncate text-meta font-medium text-ink-2">
                  Calificación
                </p>
                <p className="mt-1 font-display text-[1.5rem] leading-none text-ink sm:text-[2rem]">
                  {stats.averageRating ?? "—"}
                </p>
                <p className="mt-1 truncate font-mono text-meta text-ink-2">
                  {stats.ratingsReceived} recibidas
                </p>
              </Card>
            </div>
          </Reveal>

          {isWorker ? (
            <Reveal variant="right" delay={0.2}>
              <Card className="rounded-sheet p-6">
                <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                  Verificación
                </p>
                <h2 className="mt-2 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
                  Identidad del trabajador
                </h2>

                {verification?.status === "verified" ? (
                  <p className="mt-4 flex items-start gap-2 rounded-input border border-mint bg-mint-soft/60 px-3 py-3 text-body text-ink">
                    <CheckIcon size={18} className="mt-0.5 shrink-0 text-violet-strong" />
                    <span>
                      <span className="font-semibold">Trabajador verificado.</span>{" "}
                      Tu INE/RFC y foto fueron revisados.
                      {verification.verified_at
                        ? ` (${formatDate(verification.verified_at)})`
                        : ""}
                    </span>
                  </p>
                ) : verification?.status === "pending" ? (
                  <p className="mt-4 rounded-input border border-violet/30 bg-violet-soft/60 px-3 py-3 text-body text-ink-2">
                    <span className="font-semibold text-ink">
                      Verificación en revisión.
                    </span>{" "}
                    Un administrador está revisando tu documento y tu foto.
                  </p>
                ) : (
                  <>
                    {verification?.status === "rejected" ? (
                      <p
                        role="alert"
                        className="mt-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
                      >
                        Verificación rechazada
                        {verification.rejection_reason
                          ? `: ${verification.rejection_reason}`
                          : ""}
                        . Envía tus documentos de nuevo.
                      </p>
                    ) : (
                      <p className="mt-4 text-body text-ink-2">
                        Aún no enviaste documentos. Un administrador debe
                        verificar tu INE/RFC y tu foto antes de que puedas
                        postularte.
                      </p>
                    )}

                    <form onSubmit={handleSendVerification} className="mt-5">
                      <Dropdown
                        id="verification-doc-type"
                        label="Tipo de documento"
                        value={docType}
                        options={[
                          { value: "ine", label: "INE" },
                          { value: "rfc", label: "RFC" },
                        ]}
                        onChange={setDocType}
                      />
                      <div className="mt-4">
                        <Input
                          label="Número de documento"
                          value={docNumber}
                          onChange={(e) => setDocNumber(e.target.value)}
                          placeholder={docType === "ine" ? "Ej. ABC1234567890" : "Ej. ABCD123456XYZ"}
                        />
                      </div>
                      <div className="mb-4">
                        <label className="label" htmlFor="verification-photo">
                          Foto del documento
                        </label>
                        <input
                          id="verification-photo"
                          type="file"
                          accept="image/*,.pdf"
                          className="field file:mr-3 file:rounded-pill file:border-0 file:bg-violet-soft file:px-3 file:py-1 file:text-meta file:font-semibold file:text-violet-strong"
                          onChange={(e) =>
                            setDocFile(e.target.files?.[0] ?? null)
                          }
                        />
                      </div>

                      {verifError ? (
                        <p
                          role="alert"
                          className="mb-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2.5 text-meta text-danger"
                        >
                          {verifError}
                        </p>
                      ) : null}
                      {verifSent ? (
                        <p
                          role="status"
                          className="mb-4 flex items-start gap-2 rounded-input border border-mint bg-mint-soft/60 px-3 py-2.5 text-meta font-medium text-ink"
                        >
                          <CheckIcon size={16} className="mt-0.5 shrink-0 text-violet-strong" />
                          Documentos enviados. Están en revisión.
                        </p>
                      ) : null}

                      <Button
                        type="submit"
                        size="sm"
                        loading={sendingVerif}
                        arrow
                        className="w-full sm:w-auto"
                      >
                        Enviar a revisión
                      </Button>
                    </form>
                  </>
                )}
              </Card>
            </Reveal>
          ) : null}

          <Reveal variant="right" delay={0.22}>
            <Card className="rounded-sheet p-6">
              <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                Apariencia
              </p>
              <h2 className="mt-2 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
                Tema
              </h2>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-body font-medium text-ink">Modo oscuro</p>
                  <p className="text-meta text-ink-2">
                    Se guarda en este dispositivo.
                  </p>
                </div>
                <ThemeToggle />
              </div>
            </Card>
          </Reveal>

          <Reveal variant="right" delay={0.26}>
            <Card className="rounded-sheet p-6">
              <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                Sesión
              </p>
              <h2 className="mt-2 text-[1.4rem] font-semibold tracking-[-0.01em] text-ink">
                Cerrar sesión
              </h2>
              <p className="mt-1 text-body text-ink-2">
                Sal de tu cuenta en este dispositivo. El loader de marca te
                acompaña al salir.
              </p>
              <Button
                variant="secondary"
                className="mt-4 w-full sm:w-auto"
                onClick={handleLogout}
              >
                Cerrar sesión
              </Button>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
