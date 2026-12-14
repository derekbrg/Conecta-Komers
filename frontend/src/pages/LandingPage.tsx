import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { api } from "../api/client";
import type { Category, Paginated } from "../api/types";
import carpenterImage from "../assets/landing/carpenter.webp";
import electricianImage from "../assets/landing/electrician.webp";
import plumberImage from "../assets/landing/plumber.webp";
import sinkPlumbingImage from "../assets/landing/sink-plumbing.webp";
import welderImage from "../assets/landing/welder.webp";
import workerImage from "../assets/landing/worker.webp";
import { ButtonLink } from "../components/Button";
import { CheckIcon } from "../components/CheckIcon";
import { EditorialImage } from "../components/landing/EditorialImage";
import { FaqAccordion } from "../components/landing/FaqAccordion";
import { LandingFooter } from "../components/landing/LandingFooter";
import { ProcessNarrative } from "../components/landing/ProcessNarrative";
import {
  AssignedMock,
  ProposalsMock,
  RatingMock,
  RequestMock,
} from "../components/landing/ProductMocks";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  StaggerList,
  StaggerListItem,
} from "../components/Reveal";
import { ScrollProgress } from "../components/ScrollProgress";
import { EASE_OUT } from "../components/motion/tokens";

const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "plomeria",
    name: "Plomería",
    description: "Instalaciones, fugas y mantenimiento.",
    is_active: true,
  },
  {
    id: "albanileria",
    name: "Albañilería",
    description: "Obra, muros y acabados.",
    is_active: true,
  },
];

const STEPS = [
  {
    number: "01",
    title: "Publica tu solicitud",
    body: "Describe el servicio, elige una categoría, indica tu zona y agrega un presupuesto opcional.",
    mock: <RequestMock />,
  },
  {
    number: "02",
    title: "Recibe propuestas",
    body: "Profesionales compatibles por categoría y zona se postulan con sus propuestas y cotizaciones.",
    mock: <ProposalsMock />,
  },
  {
    number: "03",
    title: "Compara y elige",
    body: "Revisa las postulaciones, negocia los detalles y selecciona al profesional que hará el trabajo.",
    mock: <AssignedMock />,
  },
  {
    number: "04",
    title: "Completa y califica",
    body: "Da seguimiento, confirma la finalización y comparte tu valoración de 1 a 5.",
    mock: <RatingMock />,
  },
];

const TRUST = [
  {
    key: "cuenta",
    title: "Verificación de cuenta",
    body: "El registro contempla verificación de correo electrónico y teléfono antes de operar.",
  },
  {
    key: "profesionales",
    title: "Revisión de profesionales",
    body: "La administración revisa manualmente INE, RFC y foto antes de habilitar a un trabajador.",
  },
  {
    key: "valoraciones",
    title: "Valoraciones mutuas",
    body: "Cliente y trabajador pueden calificarse de 1 a 5 estrellas al finalizar el servicio.",
  },
  {
    key: "privacidad",
    title: "Privacidad del teléfono",
    body: "El teléfono se expone únicamente con el consentimiento explícito de cada usuario.",
  },
  {
    key: "pagos",
    title: "Transparencia en los pagos",
    body: "Las condiciones se acuerdan directamente entre cliente y trabajador. Conecta Komers no procesa pagos.",
  },
];

const FAQS = [
  {
    q: "¿El pago se hace dentro de la plataforma?",
    a: "No. Cliente y trabajador acuerdan el pago directamente. Conecta Komers facilita el contacto y el seguimiento, no retiene ni procesa dinero.",
  },
  {
    q: "¿Cómo se verifica a un trabajador?",
    a: "La administración revisa INE, RFC y foto antes de habilitarlo para postularse. No implica certificaciones adicionales.",
  },
  {
    q: "¿Cuántos servicios puede tener un trabajador?",
    a: "Uno activo a la vez. Así se protege el compromiso con cada cliente y la calidad del trabajo.",
  },
  {
    q: "¿Cómo funcionan las calificaciones?",
    a: "Al cerrar el servicio, ambas partes se califican de 1 a 5. La reputación se construye en ambos sentidos.",
  },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
      {children}
    </p>
  );
}

function TrustIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    cuenta: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
    profesionales: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0114 0" />
      </>
    ),
    valoraciones: (
      <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9z" />
    ),
    privacidad: (
      <>
        <rect x="7" y="3" width="10" height="18" rx="2" />
        <path d="M11 18h2" />
      </>
    ),
    pagos: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M3 10h18" />
      </>
    ),
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function LandingPage() {
  const reduced = useReducedMotion();
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [usingFallback, setUsingFallback] = useState(true);

  useEffect(() => {
    // El catálogo requiere sesión; para visitantes se muestra el estado honesto.
    if (!localStorage.getItem("konkom.access")) return;

    api
      .get<Paginated<Category>>("/categories/")
      .then((response) => {
        if (response.data.results.length > 0) {
          setCategories(response.data.results);
          setUsingFallback(false);
        }
      })
      .catch(() => {
        /* Se conserva el estado alternativo. */
      });
  }, []);

  function imageForCategory(name: string) {
    const normalized = name.toLowerCase();
    if (normalized.includes("plom")) return plumberImage;
    if (normalized.includes("alba") || normalized.includes("constru"))
      return workerImage;
    return null;
  }

  const shownCategories = categories.slice(0, 2);

  return (
    <div>
      <ScrollProgress />

      {/* 02 — HERO */}
      <section className="bg-canvas">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pb-24 lg:pt-16">
          <div>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0 : 0.55,
                delay: reduced ? 0 : 0.08,
                ease: EASE_OUT,
              }}
            >
              <Eyebrow>Marketplace de oficios · México</Eyebrow>
            </motion.div>

            <h1 className="mt-4 max-w-[15ch] text-[2.55rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[4rem] lg:text-[4.3rem]">
              <span className="sr-only">
                El profesional adecuado, más cerca de lo que crees.
              </span>
              <span aria-hidden="true">
                {[
                  "El profesional",
                  "adecuado,",
                  "más cerca de lo",
                  "que crees.",
                ].map((line, index) => (
                  <span
                    key={line}
                    className="block overflow-hidden pb-[0.12em] -mb-[0.12em]"
                  >
                    <motion.span
                      className="block"
                      initial={reduced ? false : { opacity: 0, y: 44 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? 0 : 0.8,
                        delay: reduced ? 0 : 0.2 + index * 0.12,
                        ease: EASE_OUT,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </span>
            </h1>

            <motion.p
              className="mt-5 max-w-xl text-lead text-ink-2"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0 : 0.6,
                delay: reduced ? 0 : 0.85,
                ease: EASE_OUT,
              }}
            >
              Publica lo que necesitas, recibe cotizaciones de profesionales de
              tu zona y elige con quién trabajar.
            </motion.p>

            <motion.div
              className="mt-7 flex flex-wrap gap-3"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0 : 0.6,
                delay: reduced ? 0 : 0.95,
                ease: EASE_OUT,
              }}
            >
              <ButtonLink to="/register?rol=cliente" arrow>
                Publicar una solicitud
              </ButtonLink>
              <ButtonLink
                to="/register?rol=trabajador"
                variant="secondary"
              >
                Soy profesional
              </ButtonLink>
            </motion.div>

            <motion.p
              className="mt-5 text-meta text-ink-2"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced ? 0 : 1.05,
              }}
            >
              Pago directo entre las partes · Verificación INE/RFC
            </motion.p>
          </div>

          <div className="relative">
            <motion.div
              className="relative overflow-hidden rounded-sheet"
              initial={reduced ? false : { opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: reduced ? 0 : 0.9,
                delay: reduced ? 0 : 0.3,
                ease: EASE_OUT,
              }}
            >
              <EditorialImage
                src={electricianImage}
                alt="Técnico revisando una instalación eléctrica"
                width={1050}
                height={1400}
                loading="eager"
                reveal={false}
                parallax={28}
                className="relative aspect-[4/3] w-full sm:aspect-[5/4] lg:aspect-[4/5]"
              />
            </motion.div>

            <Reveal
              variant="scale"
              delay={0.15}
              className="mt-4 lg:absolute lg:-bottom-12 lg:-left-10 lg:mt-0 lg:w-[92%]"
            >
              <RequestMock />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03 — CONCEPTO */}
      <section id="concepto" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <EditorialImage
              src={sinkPlumbingImage}
              alt="Manos ajustando una pieza de tubería bajo el fregadero"
              width={933}
              height={1400}
              loading="lazy"
              parallax={26}
              className="relative aspect-[4/3] w-full rounded-sheet"
            />

            <StaggerGroup className="lg:pl-6" stagger={0.1}>
              <StaggerItem>
                <Eyebrow>El problema</Eyebrow>
              </StaggerItem>
              <StaggerItem>
                <h2 className="mt-3 max-w-[16ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem] sm:leading-[1.08]">
                  Un problema menos. Una conexión más.
                </h2>
              </StaggerItem>
              <StaggerItem>
                <p className="mt-5 max-w-xl text-lead text-ink-2">
                  Encontrar a la persona indicada no debería convertirse en otro
                  problema. Conecta Komers organiza el proceso para publicar lo
                  que necesitas, recibir propuestas y elegir.
                </p>
              </StaggerItem>
              <StaggerItem>
                <div
                  className="mt-8 h-px w-24 bg-violet"
                  aria-hidden="true"
                />
              </StaggerItem>
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* 04 — CATEGORÍAS */}
      <section id="servicios" className="bg-surface-soft py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <Eyebrow>Servicios</Eyebrow>
                <h2 className="mt-3 max-w-[18ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem] sm:leading-[1.08]">
                  El oficio que necesitas, en un mismo lugar.
                </h2>
                <p className="mt-3 max-w-xl text-lead text-ink-2">
                  Encuentra diferentes categorías de profesionales y publica la
                  solicitud del servicio que necesitas.
                </p>
              </div>
              {usingFallback ? (
                <p className="max-w-xs text-meta text-ink-2">
                  Mostrando oficios de ejemplo documentados. El catálogo completo
                  se habilita al iniciar sesión.
                </p>
              ) : null}
            </div>
          </Reveal>

          <StaggerGroup
            className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]"
            stagger={0.12}
          >
            {shownCategories.map((category, index) => {
              const image = imageForCategory(category.name);
              const large = index === 0;

              return (
                <StaggerItem
                  key={category.id}
                  variant={index === 0 ? "left" : "right"}
                  className={large ? "lg:row-span-2" : ""}
                >
                  <article
                    className={`landing-card group relative h-full overflow-hidden rounded-sheet bg-violet-deep ${
                      large ? "min-h-[360px] lg:min-h-full" : "min-h-[220px]"
                    }`}
                  >
                    {image ? (
                      <EditorialImage
                        src={image}
                        alt={`Oficio de ${category.name}`}
                        width={1400}
                        height={1050}
                        loading="lazy"
                        reveal={false}
                        parallax={18}
                        className="absolute inset-0"
                        imageClassName="transition-[filter] duration-300 group-hover:brightness-105"
                      />
                    ) : null}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-colors duration-300 group-hover:from-black/90"
                      aria-hidden="true"
                    />
                    <div className="relative flex h-full min-h-[inherit] flex-col justify-end p-6 text-white">
                      <h3 className="font-display text-[1.75rem] leading-tight text-white">
                        {category.name}
                      </h3>
                      {category.description ? (
                        <p className="mt-1 max-w-sm text-body text-white/80">
                          {category.description}
                        </p>
                      ) : null}
                      <Link
                        to="/register?rol=cliente"
                        className="mt-3 inline-flex items-center gap-1.5 text-meta font-semibold text-white underline underline-offset-4 focus-visible:outline-white"
                      >
                        Publicar solicitud
                        <span className="landing-arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}

            <StaggerItem variant="right" className="grid gap-4">
              <div className="landing-card-soft h-full rounded-sheet border border-line bg-surface p-6">
                <p className="font-display text-title text-ink">
                  {usingFallback
                    ? "El catálogo completo está en la app"
                    : "Explora todas las categorías"}
                </p>
                <p className="mt-2 text-body text-ink-2">
                  {usingFallback
                    ? "Inicia sesión o crea tu cuenta para consultar todos los oficios disponibles."
                    : "Consulta el catálogo actualizado y publica la solicitud de tu servicio."}
                </p>
                <div className="mt-4">
                  <ButtonLink
                    to={usingFallback ? "/login" : "/register?rol=cliente"}
                    variant="secondary"
                    size="sm"
                    arrow
                  >
                    {usingFallback ? "Iniciar sesión" : "Crear cuenta"}
                  </ButtonLink>
                </div>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* 05 — CÓMO FUNCIONA */}
      <section id="como-funciona" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <Eyebrow>Cómo funciona</Eyebrow>
            <h2 className="mt-3 max-w-[18ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem] sm:leading-[1.08]">
              De lo que necesitas a quien puede hacerlo.
            </h2>
          </Reveal>

          <ProcessNarrative steps={STEPS} />
        </div>
      </section>

      {/* 06 — PROFESIONALES */}
      <section id="profesionales" className="bg-surface-soft py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <EditorialImage
              src={carpenterImage}
              alt="Carpintero cepillando una pieza de madera en su taller"
              width={1400}
              height={934}
              loading="lazy"
              parallax={26}
              className="relative aspect-[4/3] w-full rounded-sheet"
            />

            <div>
              <StaggerGroup stagger={0.1}>
                <StaggerItem>
                  <Eyebrow>Para profesionales</Eyebrow>
                </StaggerItem>
                <StaggerItem>
                  <h2 className="mt-3 max-w-[16ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem] sm:leading-[1.08]">
                    Tu oficio merece nuevas oportunidades.
                  </h2>
                </StaggerItem>
                <StaggerItem>
                  <p className="mt-4 max-w-xl text-lead text-ink-2">
                    Conecta con personas que necesitan tu trabajo, recibe
                    solicitudes compatibles y presenta tus propias cotizaciones.
                  </p>
                </StaggerItem>
              </StaggerGroup>

              <StaggerList
                className="mt-6 grid gap-2 text-body text-ink-2 sm:grid-cols-2"
                stagger={0.06}
              >
                {[
                  "Define los oficios que realizas.",
                  "Establece tu zona de cobertura.",
                  "Recibe solicitudes compatibles.",
                  "Postúlate con tus cotizaciones.",
                  "Negocia directamente con clientes.",
                  "Consulta tus servicios asignados.",
                ].map((benefit) => (
                  <StaggerListItem
                    key={benefit}
                    className="flex items-start gap-2"
                  >
                    <CheckIcon
                      size={14}
                      className="mt-1 shrink-0 text-violet-strong"
                    />
                    {benefit}
                  </StaggerListItem>
                ))}
              </StaggerList>

              <Reveal variant="up" delay={0.15} className="mt-6">
                <ButtonLink to="/register?rol=trabajador" arrow>
                  Quiero ofrecer mis servicios
                </ButtonLink>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 07 — CONFIANZA */}
      <section id="confianza" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <Reveal>
              <Eyebrow>Confianza</Eyebrow>
              <h2 className="mt-3 max-w-[14ch] text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3rem] sm:leading-[1.08]">
                Las buenas conexiones empiezan con confianza.
              </h2>
              <p className="mt-4 max-w-md text-lead text-ink-2">
                Mecanismos reales para que dar el primer paso sea más claro.
              </p>
            </Reveal>

            <StaggerGroup
              className="divide-y divide-line border-y border-line"
              stagger={0.08}
            >
              {TRUST.map((item) => (
                <StaggerItem key={item.key} variant="right">
                  <div className="grid gap-3 py-5 sm:grid-cols-[1fr_1.4fr] sm:gap-6">
                    <div className="flex items-center gap-3 text-ink">
                      <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-violet-soft text-violet-strong">
                        <TrustIcon name={item.key} />
                      </span>
                      <h3 className="text-body font-semibold text-ink">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-body text-ink-2">{item.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-surface-soft py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <Eyebrow>Preguntas</Eyebrow>
              <h2 className="mt-3 text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
                Lo esencial antes de empezar.
              </h2>
            </Reveal>
            <Reveal variant="fade" delay={0.1}>
              <FaqAccordion items={FAQS} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 08 — CTA FINAL */}
      <section className="bg-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-sheet bg-action px-6 py-12 text-white sm:px-10 sm:py-16">
              <div className="pointer-events-none absolute -right-10 -top-10 hidden opacity-10 lg:block">
                <img
                  src={welderImage}
                  alt=""
                  width={1400}
                  height={934}
                  aria-hidden="true"
                  className="h-72 w-72 rounded-pill object-cover"
                />
              </div>
              <div className="relative max-w-3xl">
                <h2 className="text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[3.2rem]">
                  Todo comienza con una conexión.
                </h2>
                <p className="mt-4 max-w-xl text-lead text-white">
                  Publica lo que necesitas o comienza a ofrecer tus servicios.
                  Conecta Komers acerca a quienes necesitan un trabajo con
                  quienes saben realizarlo.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <ButtonLink
                    to="/register?rol=cliente"
                    variant="inverse"
                    arrow
                    className="focus-visible:outline-white"
                  >
                    Necesito un servicio
                  </ButtonLink>
                  <ButtonLink
                    to="/register?rol=trabajador"
                    variant="ghost"
                    className="focus-visible:outline-white"
                  >
                    Quiero ofrecer mis servicios
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 09 — FOOTER */}
      <LandingFooter />
    </div>
  );
}
