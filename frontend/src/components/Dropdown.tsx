import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon } from "./CheckIcon";
import { EASE_OUT } from "./motion/tokens";

export interface DropdownOption {
  value: string;
  label: string;
}

const SEARCH_THRESHOLD = 7;

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Dropdown propio (sustituye al <select> nativo), escalable:
 * - Con muchas opciones muestra buscador interno que filtra al escribir
 *   (sin importar acentos), con conteo y estado vacio.
 * - En movil el menu se convierte en bottom-sheet con buscador fijo.
 * - Cierre con Escape o click fuera; opciones de 44px para tactil.
 */
export function Dropdown({
  id,
  label,
  step,
  value,
  options,
  onChange,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  step?: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);
  const showSearch = options.length > SEARCH_THRESHOLD;

  const filtered = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return options;
    return options.filter((option) =>
      normalize(option.label).includes(term),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`relative ${open ? "z-[60]" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <label className="label" htmlFor={id}>
        {step ? (
          <span className="mr-2 font-mono text-violet-strong">{step}</span>
        ) : null}
        {label}
      </label>
      <button
        id={id}
        type="button"
        className={`field flex items-center justify-between gap-2 text-left ${
          error ? "border-danger" : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={error ? true : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={`truncate ${selected ? "" : "text-ink-2"}`}>
          {selected?.label ?? placeholder ?? "Selecciona…"}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-ink-2 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {open ? (
          <>
            <button
              type="button"
              aria-label="Cerrar lista"
              className="fixed inset-0 z-40 cursor-default bg-black/40 sm:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="absolute inset-x-0 top-full z-50 mt-2 flex max-h-80 w-full flex-col overflow-hidden rounded-input border border-line bg-surface shadow-lift max-sm:fixed max-sm:inset-x-3 max-sm:bottom-[calc(5.5rem_+_env(safe-area-inset-bottom))] max-sm:top-auto max-sm:mt-0 max-sm:max-h-[min(65dvh,32rem)] max-sm:w-auto max-sm:rounded-[20px]"
              initial={reduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }
              }
              transition={{ duration: reduced ? 0 : 0.18, ease: EASE_OUT }}
            >
              {/* Cabecera solo movil: asa + titulo + cerrar (affordance clara) */}
              <div className="border-b border-line px-4 pb-2 pt-3 sm:hidden">
                <div
                  className="mx-auto h-1 w-10 rounded-pill bg-ink-2/40"
                  aria-hidden="true"
                />
                <div className="mt-1 flex min-h-[44px] items-center justify-between gap-3">
                  <span className="text-body font-semibold text-ink">
                    {label}
                  </span>
                  <button
                    type="button"
                    aria-label="Cerrar lista"
                    className="-mr-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill text-ink-2 hover:bg-violet-soft"
                    onClick={() => setOpen(false)}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
              </div>

              {showSearch ? (
                <div className="border-b border-line p-2">
                  <input
                    type="search"
                    autoFocus
                    className="field min-h-[44px]"
                    placeholder={`Buscar ${label.toLowerCase()}…`}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label={`Buscar en ${label}`}
                  />
                </div>
              ) : null}

              <ul
                role="listbox"
                aria-labelledby={id}
                className="min-h-0 flex-1 overflow-y-auto p-1.5"
              >
                {filtered.length === 0 ? (
                  <li className="px-3 py-4 text-meta text-ink-2">
                    Sin resultados para &ldquo;{query.trim()}&rdquo;.
                  </li>
                ) : (
                  filtered.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <li key={option.value || "__empty"}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-body transition-colors [@media(hover:hover)]:hover:bg-violet-soft/70 ${
                            isSelected
                              ? "bg-violet-soft/60 font-semibold text-violet-strong"
                              : "text-ink"
                          }`}
                          onClick={() => {
                            onChange(option.value);
                            setOpen(false);
                          }}
                        >
                          <span className="truncate">{option.label}</span>
                          {isSelected ? (
                            <CheckIcon size={16} className="shrink-0" />
                          ) : null}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>

              {showSearch ? (
                <p className="border-t border-line px-3 py-2 font-mono text-meta text-ink-2">
                  {filtered.length} de {options.length} opciones
                </p>
              ) : null}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {error ? <p className="mt-1 text-meta text-danger">{error}</p> : null}
    </div>
  );
}
