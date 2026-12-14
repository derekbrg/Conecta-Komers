import type { User } from "../api/types";

/** Un perfil esta incompleto solo cuando la marca viene explicita en null. */
export function isOnboardingPending(
  user: Pick<User, "onboarding_completed_at"> | null | undefined,
): boolean {
  return !!user && user.onboarding_completed_at === null;
}
