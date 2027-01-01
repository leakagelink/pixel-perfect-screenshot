import type { PlanId, Role } from "@/types";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  roles: Role[];
  emailVerified: boolean;
  phoneVerified: boolean;
  planId: PlanId;
  status: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}

const ACCESS_KEY = "nearkaam.access";
const REFRESH_KEY = "nearkaam.refresh";
const USER_KEY = "nearkaam.user";
const LEGACY_ACCESS_KEY = "kaamsetu.access";
const LEGACY_REFRESH_KEY = "kaamsetu.refresh";
const LEGACY_USER_KEY = "kaamsetu.user";

function readStored(key: string, legacyKey: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key) ?? window.localStorage.getItem(legacyKey);
}

export const SESSION_EVENT = "nearkaam:session";
const announce = (): void => {
  window.dispatchEvent(new Event(SESSION_EVENT));
};

export const sessionStore = {
  getAccessToken: (): string | null => readStored(ACCESS_KEY, LEGACY_ACCESS_KEY),
  getRefreshToken: (): string | null => readStored(REFRESH_KEY, LEGACY_REFRESH_KEY),
  getUser: (): SessionUser | null => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(readStored(USER_KEY, LEGACY_USER_KEY) ?? "null") as SessionUser | null;
    } catch {
      return null;
    }
  },
  set: (session: AuthSession): void => {
    window.localStorage.setItem(ACCESS_KEY, session.accessToken);
    window.localStorage.setItem(REFRESH_KEY, session.refreshToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
    window.localStorage.removeItem(LEGACY_ACCESS_KEY);
    window.localStorage.removeItem(LEGACY_REFRESH_KEY);
    window.localStorage.removeItem(LEGACY_USER_KEY);
    announce();
  },
  setUser: (user: SessionUser): void => {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    announce();
  },
  clear: (): void => {
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem(LEGACY_ACCESS_KEY);
    window.localStorage.removeItem(LEGACY_REFRESH_KEY);
    window.localStorage.removeItem(LEGACY_USER_KEY);
    announce();
  },
};
