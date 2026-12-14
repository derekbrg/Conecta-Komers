import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { isOnboardingPending } from "../auth/onboarding";
import type { ReactNode } from "react";
import { BrandedLoader } from "./BrandedLoader";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <BrandedLoader label="Cargando tu espacio" />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (isOnboardingPending(user)) {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
}
