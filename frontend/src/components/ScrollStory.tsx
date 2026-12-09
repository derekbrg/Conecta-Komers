import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AppPreview } from "./AppPreview";
import { Button } from "./Button";

const STORY = [
  {
    eyebrow: "Publica",
    title: "Cuéntanos qué necesitas.",
    body: "Categoría, descripción, zona y presupuesto opcional. Sin papeleo y sin costo por publicar.",
    bullets: [
      "Categorías de oficio reales.",
      "Matching por código postal.",
      "Presupuesto abierto o definido.",
    ],
    cta: {
      label: "Publicar una solicitud",
      to: "/register?rol=cliente",
      variant: "primary" as const,
    },
  },
  {
    eyebrow: "Recibe",
    title: "Elige entre propuestas reales.",
    body: "Trabajadores de tu categoría y zona se postulan con precio y detalle. Tú decides a quién asignar.",
    bullets: [
      "Solo trabajadores verificados.",
      "Un servicio activo por trabajador.",
      "Sin pagos dentro de la plataforma.",
    ],
    cta: {
      label: "Quiero recibir trabajo",
      to: "/register?rol=trabajador",
      variant: "secondary" as const,
    },
  },
  {
    eyebrow: "Cierra",
    title: "Termina y califica en ambos sentidos.",
    body: "El trabajador marca el servicio como completado y ambas partes se califican de 1 a 5. Sin calificación mutua, no hay cierre.",
    bullets: [
      "Cierre bilateral obligatorio.",
      "Reputación para ambas partes.",
      "Historial en el perfil.",
    ],
    cta: {
      label: "Ver mi cuenta",
      to: "/login",
      variant: "secondary" as const,
    },
  },
];

export function ScrollStory() {
  const [active, setActive] = useState(0);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    let frame = 0;

    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewportCenter = window.innerHeight / 2;
        let bestIndex = 0;
        let bestDistance = Number.POSITIVE_INFINITY;

        itemRefs.current.forEach((element, index) => {
          if (!element) return;
          const rect = element.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestIndex = index;
          }
        });
        setActive(bestIndex);
      });
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="py-16">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="hidden lg:block">
            <AppPreview
              forcedStep={active === 2 ? 3 : active}
              showControls={false}
            />
          </div>
          <div className="lg:hidden">
            <AppPreview forcedStep={active === 2 ? 3 : active} showControls />
          </div>
        </div>

        <div>
          {STORY.map((item, index) => (
            <div
              key={item.title}
              data-index={index}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              className="flex min-h-[55vh] flex-col justify-center border-t border-line py-10 first:border-t-0"
            >
              <p className="text-meta font-semibold uppercase tracking-[0.18em] text-violet-strong">
                {item.eyebrow}
              </p>
              <h2 className="mt-3 max-w-xl font-display text-[2.1rem] leading-[2.3rem] text-ink sm:text-[2.6rem] sm:leading-[2.8rem]">
                {item.title}
              </h2>
              <p className="mt-3 max-w-lg text-body text-ink-2">{item.body}</p>
              <ul className="mt-5 space-y-2 text-body text-ink-2">
                {item.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-pill bg-violet" />
                    {bullet}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link to={item.cta.to}>
                  <Button variant={item.cta.variant}>{item.cta.label}</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
