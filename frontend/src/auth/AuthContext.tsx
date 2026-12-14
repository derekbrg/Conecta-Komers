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
  /** Etiqueta del proceso en curso (login, registro…); null si no hay ninguno. */
  busyLabel: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string, rol?: "cliente" | "trabajador") => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);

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

  const refreshUser = useCallback(async (): Promise<User> => {
    const me = await api.get<User>("/users/me/");
    setUser(me.data);
    return me.data;
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    setBusyLabel("Iniciando sesión");
    try {
      const { data } = await api.post<TokenPair>("/auth/jwt/create/", {
        identifier,
        password,
      });
      storeTokens(data);
      const me = await api.get<User>("/users/me/");
      setUser(me.data);
    } finally {
      setBusyLabel(null);
    }
  }, []);

  const loginWithGoogle = useCallback(
    async (idToken: string, rol?: "cliente" | "trabajador") => {
      setBusyLabel("Conectando con Google");
      try {
        const { data } = await api.post<{ tokens: TokenPair }>(
          "/auth/google/",
          { id_token: idToken, rol },
        );
        storeTokens(data.tokens);
        const me = await api.get<User>("/users/me/");
        setUser(me.data);
      } finally {
        setBusyLabel(null);
      }
    },
    [],
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    setBusyLabel("Creando tu cuenta");
    try {
      const { data } = await api.post<{ user: User; tokens: TokenPair }>(
        "/auth/register/",
        payload,
      );
      storeTokens(data.tokens);
      setUser(data.user);
    } finally {
      setBusyLabel(null);
    }
  }, []);

  const logout = useCallback(async () => {
    setBusyLabel("Cerrando sesión");
    try {
      // Breve pausa para que la transicion de marca se perciba al salir.
      await new Promise((resolve) => setTimeout(resolve, 650));
      clearTokens();
      setUser(null);
    } finally {
      setBusyLabel(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      busyLabel,
      login,
      loginWithGoogle,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, busyLabel, login, loginWithGoogle, register, logout, refreshUser],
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
