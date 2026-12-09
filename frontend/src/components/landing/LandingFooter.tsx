import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../Logo";

function Column({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 text-meta font-semibold uppercase tracking-wide text-ink">
        {title}
      </p>
      <ul className="space-y-2 text-meta text-ink-2">{children}</ul>
    </div>
  );
}

const CURRENT_YEAR = new Date().getFullYear();

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface-soft py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo variant="ink" height={36} />
            <p className="mt-3 max-w-xs text-body text-ink-2">
              Marketplace de oficios en México. Publica lo que necesitas y elige
              entre profesionales de tu zona.
            </p>
            <p className="mt-3 text-meta text-ink-2">
              El pago se acuerda directamente entre cliente y trabajador.
            </p>
          </div>

          <Column title="Explorar">
            <li>
              <a href="#servicios" className="hover:text-violet-strong">
                Servicios
              </a>
            </li>
            <li>
              <a href="#como-funciona" className="hover:text-violet-strong">
                Cómo funciona
              </a>
            </li>
            <li>
              <a href="#confianza" className="hover:text-violet-strong">
                Confianza
              </a>
            </li>
          </Column>

          <Column title="Clientes">
            <li>
              <Link to="/register?rol=cliente" className="hover:text-violet-strong">
                Publicar solicitud
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-violet-strong">
                Iniciar sesión
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-violet-strong">
                Crear cuenta
              </Link>
            </li>
          </Column>

          <Column title="Profesionales">
            <li>
              <Link to="/register?rol=trabajador" className="hover:text-violet-strong">
                Ofrecer servicios
              </Link>
            </li>
            <li>
              <Link to="/register?rol=trabajador" className="hover:text-violet-strong">
                Registro de profesionales
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-violet-strong">
                Iniciar sesión
              </Link>
            </li>
          </Column>

          <Column title="Información">
            <li>
              <a href="#concepto" className="hover:text-violet-strong">
                Sobre Conecta Komers
              </a>
            </li>
            <li>
              <a href="#faq" className="hover:text-violet-strong">
                Preguntas frecuentes
              </a>
            </li>
            <li>
              <span>Contacto desde la app</span>
            </li>
          </Column>
        </div>

        <div className="mt-8 grid gap-4 border-t border-line pt-6 text-meta text-ink-2 md:grid-cols-[1fr_auto]">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <span>Aviso de privacidad (en preparación)</span>
            <span>Términos y condiciones (en preparación)</span>
          </div>
          <p>
            © {CURRENT_YEAR} Conecta Komers. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
