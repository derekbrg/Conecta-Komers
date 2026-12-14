import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import type { TokenPair } from "./types";

// Por defecto ruta relativa: en dev Vite la proxea al backend local
// (mismo origen, sin CORS). VITE_API_URL permite forzar otra URL (ej. prod).
const BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";

export const ACCESS_KEY = "conkom.access";
export const REFRESH_KEY = "conkom.refresh";

export const api = axios.create({ baseURL: BASE_URL });

export function storeTokens(tokens: TokenPair): void {
  localStorage.setItem(ACCESS_KEY, tokens.access);
  localStorage.setItem(REFRESH_KEY, tokens.refresh);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const access = localStorage.getItem(ACCESS_KEY);
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let refreshing: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) throw new Error("No hay refresh token");
  const response = await axios.post<TokenPair>(`${BASE_URL}/auth/token/refresh/`, {
    refresh,
  });
  localStorage.setItem(ACCESS_KEY, response.data.access);
  return response.data.access;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        refreshing = refreshing ?? refreshAccessToken();
        const access = await refreshing;
        refreshing = null;
        original.headers.Authorization = `Bearer ${access}`;
        return api(original);
      } catch (refreshError) {
        refreshing = null;
        clearTokens();
        throw refreshError;
      }
    }
    throw error;
  },
);
