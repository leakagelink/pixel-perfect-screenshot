import { env } from "@/config/env";
import { sessionStore, type AuthSession } from "./session";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Where the backend should plug in the session token (cookie, memory, etc.). */
let authTokenProvider: () => string | null = () => sessionStore.getAccessToken();
export const setAuthTokenProvider = (provider: () => string | null): void => {
  authTokenProvider = provider;
};

const OFFLINE = "Can't reach NearKaam right now. Check your internet connection and try again.";

async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, OFFLINE);
  }
}

let refreshing: Promise<boolean> | null = null;

async function doRefresh(): Promise<boolean> {
  const refreshToken = sessionStore.getRefreshToken();
  if (!refreshToken) return false;
  const response = await send(`${env.apiBaseUrl}/auth/refresh`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    // Only a rejected token ends the session; server trouble should not sign people out.
    if (response.status === 401 || response.status === 400 || response.status === 403) {
      sessionStore.clear();
      return false;
    }
    throw new ApiError(response.status, "NearKaam is busy right now. Please try again in a moment.");
  }
  sessionStore.set((await response.json()) as AuthSession);
  return true;
}

/** Refresh tokens work once, so parallel requests share one refresh. */
function refreshSession(): Promise<boolean> {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

function isExpired(token: string): boolean {
  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const { exp } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return typeof exp === "number" && exp * 1000 < Date.now() + 10_000;
  } catch {
    return false;
  }
}

async function request<T>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
  const isAuthCall = path.startsWith("/auth/otp");
  let token = isAuthCall ? null : authTokenProvider();
  // Public endpoints ignore an expired token silently, so renew it before asking.
  if (token && retry && isExpired(token) && sessionStore.getRefreshToken()) {
    await refreshSession();
    token = authTokenProvider();
  }
  const response = await send(`${env.apiBaseUrl}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (response.status === 401 && retry && !isAuthCall && sessionStore.getRefreshToken()) {
    const renewed = authTokenProvider() !== token || (await refreshSession());
    if (renewed) return request<T>(method, path, body, false);
  }
  if (!response.ok) {
    let message =
      response.status === 429
        ? "Too many attempts. Please wait a minute and try again."
        : response.status >= 500
          ? "Something went wrong on our side. Please try again."
          : `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message && response.status !== 429 && response.status !== 500) message = payload.message;
    } catch {
      // Keep the status text when the body is not JSON.
    }
    throw new ApiError(response.status, message);
  }
  // NestJS answers `null` with an empty body.
  const raw = await response.text();
  return (raw ? JSON.parse(raw) : null) as T;
}

export const http = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};
