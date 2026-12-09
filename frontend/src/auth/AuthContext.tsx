import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, clearTokens, storeTokens } from "../api/client";
import { ACCESS_KEY } from "../api/client";
import type { TokenPair, User } from "../api/types";

export interface RegisterPayload {
  email: string;
  password: string;
  telefono?: string;
  rol: "cliente" | "trabajador";
  first_name?: string;
  last_name?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string, rol?: "cliente" | "trabajador") => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(ACCESS_KEY)) {
      setLoading(false);
      return;
    }
    api
      .get<User>("/users/me/")
      .then((response) => setUser(response.data))
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<TokenPair>("/auth/jwt/create/", {
      email,
      password,
    });
    storeTokens(data);
    const me = await api.get<User>("/users/me/");
    setUser(me.data);
  }, []);

  const loginWithGoogle = useCallback(
    async (idToken: string, rol?: "cliente" | "trabajador") => {
      const { data } = await api.post<{ tokens: TokenPair }>("/auth/google/", {
        id_token: idToken,
        rol,
      });
      storeTokens(data.tokens);
      const me = await api.get<User>("/users/me/");
      setUser(me.data);
    },
    [],
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    const { data } = await api.post<{ user: User; tokens: TokenPair }>(
      "/auth/register/",
      payload,
    );
    storeTokens(data.tokens);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, register, logout }),
    [user, loading, login, loginWithGoogle, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
