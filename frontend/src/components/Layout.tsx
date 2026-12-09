import { NavLink, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "./Button";

const navBase = "rounded-md px-3 py-2 text-sm font-medium";

function linkClass({ isActive }: { isActive: boolean }) {
  return `${navBase} ${
    isActive ? "bg-brand-100 text-brand-700" : "text-slate-600 hover:bg-slate-100"
  }`;
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-lg font-semibold text-brand-700">
            Conecta Komers
          </span>
          {user ? (
            <nav className="flex flex-wrap items-center gap-1">
              <NavLink to="/requests" className={linkClass}>
                Solicitudes
              </NavLink>
              {user.rol === "cliente" ? (
                <NavLink to="/requests/new" className={linkClass}>
                  Nueva solicitud
                </NavLink>
              ) : null}
              {user.rol === "admin" ? (
                <NavLink to="/admin" className={linkClass}>
                  Administración
                </NavLink>
              ) : null}
              <span className="ml-2 text-sm text-slate-500">{user.email}</span>
              <Button variant="secondary" onClick={handleLogout}>
                Salir
              </Button>
            </nav>
          ) : null}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
