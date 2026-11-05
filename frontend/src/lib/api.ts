import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

export const ACCESS_KEY = "cv_access";
export const REFRESH_KEY = "cv_refresh";
export const USER_KEY = "cv_user";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 45_000,
});

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function storeTokens(access: string, refresh: string): void {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearSession(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error("No refresh token");
  const response = await axios.post<{ access: string; refresh?: string }>(
    `${API_URL}/auth/refresh/`,
    { refresh },
    { headers: { "Content-Type": "application/json" } },
  );
  const { access, refresh: rotated } = response.data;
  localStorage.setItem(ACCESS_KEY, access);
  if (rotated) localStorage.setItem(REFRESH_KEY, rotated);
  return access;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retried?: boolean })
      | undefined;
    const status = error.response?.status;
    const isAuthEndpoint =
      original?.url?.includes("/auth/login/") ||
      original?.url?.includes("/auth/register/") ||
      original?.url?.includes("/auth/refresh/");

    if (status === 401 && original && !original._retried && !isAuthEndpoint) {
      original._retried = true;
      try {
        refreshPromise = refreshPromise ?? refreshAccessToken();
        const access = await refreshPromise;
        refreshPromise = null;
        original.headers.Authorization = `Bearer ${access}`;
        return api(original);
      } catch {
        refreshPromise = null;
        clearSession();
        window.dispatchEvent(new CustomEvent("cv:session-expired"));
      }
    }

    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { detail?: string; errors?: Record<string, unknown> }
      | undefined;
    if (data?.detail) return data.detail;
    if (typeof error.message === "string" && error.message) {
      if (!error.response) {
        return "Cannot reach the API. Make sure the Django server is running.";
      }
      return error.message;
    }
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
