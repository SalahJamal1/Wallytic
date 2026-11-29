import axios, { type InternalAxiosRequestConfig } from "axios";
import { jwtDecode } from "jwt-decode";
import type { LoginFormValues } from "../features/login/Login";
import type { SignupFormValues } from "../features/login/Signup";

export const api = axios.create({
  baseURL: "http://localhost:8000/api/v1",
  withCredentials: true,
});

const TOKEN_KEY = "access_token";
/** Fired when the session can't be recovered (refresh failed). */
export const SESSION_EXPIRED_EVENT = "auth:session-expired";

// Refresh a little early so a request doesn't leave with a token that
// expires in flight.
const EXPIRY_SKEW_MS = 10_000;

const AUTH_ROUTES = [
  "/auth/login",
  "/auth/signup",
  "/auth/refresh-token",
  "/auth/logout",
];

export const setAccessToken = (token: string) =>
  localStorage.setItem(TOKEN_KEY, token);

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
};

export const getValidToken = (): string | null => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) return null;

    const { exp } = jwtDecode<{ exp?: number }>(token);

    if (!exp || exp * 1000 - EXPIRY_SKEW_MS <= Date.now()) return null;

    return token;
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
};

let refreshPromise: Promise<string> | null = null;

/**
 * Exchange the httpOnly refresh-token cookie for a new access token.
 * Concurrent callers share one request, so a burst of 401s (or StrictMode's
 * double effects) doesn't race Keycloak's refresh-token rotation.
 */
export function refreshAccessToken(): Promise<string> {
  if (!localStorage.getItem(TOKEN_KEY)) {
    return Promise.reject(new Error("No authenticated session"));
  }
  refreshPromise ??= api
    .post("/auth/refresh-token")
    .then((res) => {
      const token = res.data?.access_token;
      if (!token) throw new Error("Refresh did not return an access token");
      setAccessToken(token);
      return token as string;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

const isAuthRoute = (url?: string) =>
  !!url && AUTH_ROUTES.some((route) => url.includes(route));

api.interceptors.request.use(async (config) => {
  if (isAuthRoute(config.url)) return config;

  let token = getValidToken();

  // Stored token is stale: refresh before sending instead of eating a 401.
  if (!token && localStorage.getItem(TOKEN_KEY)) {
    token = await refreshAccessToken().catch(() => null);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const original = error?.config as RetriableConfig | undefined;

    // Access token rejected: refresh once and replay the request.
    if (
      error?.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthRoute(original.url)
    ) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        clearSession();
      }
    }

    const detail = error?.response?.data?.detail;
    const message =
      (Array.isArray(detail) ? detail[0]?.msg : detail) ||
      error?.response?.data?.message ||
      error?.message ||
      "Unexpected error";

    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
  },
);

export async function login(data: LoginFormValues) {
  const res = await api.post("/auth/login", data);
  if (!res.data?.access_token) {
    throw new Error("Authentication token was not returned");
  }
  return res.data;
}
export async function signup(data: SignupFormValues) {
  const res = await api.post("/auth/signup", data);
  return res.data;
}
export async function me() {
  const res = await api.get("/auth/me");

  return res.data;
}

export async function logout() {
  // Revokes the Keycloak session and clears the refresh-token cookie.
  await api.get("/auth/logout");
}
