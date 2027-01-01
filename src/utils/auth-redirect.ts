import { roleMeta } from "@/constants/roles";
import type { Role } from "@/types";

export type PortalKind = "candidate" | "employer" | "consultancy" | "publisher" | "admin";
const PORTALS: PortalKind[] = ["candidate", "employer", "consultancy", "publisher", "admin"];

/** Keep post-login navigation on this site, and never send the user back to an auth screen. */
export function safePostLoginPath(value: string | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.startsWith("/auth")) {
    return fallback;
  }
  return value;
}

export const isAdminRole = (role: Role): boolean => role === "admin" || role === "superadmin";

/** Whether a signed-in role may open a dashboard. Employers can also publish gigs. */
export function canOpenPortal(role: Role, portal: PortalKind): boolean {
  if (portal === "admin") return isAdminRole(role);
  if (portal === "publisher") return role === "publisher" || role === "employer";
  return role === portal;
}

export function postLoginPath(role: Role, redirect?: string): string {
  const home = roleMeta(role).home;
  const path = safePostLoginPath(redirect, home);
  const portal = PORTALS.find((p) => path === `/${p}` || path.startsWith(`/${p}/`) || path.startsWith(`/${p}?`));
  return portal && !canOpenPortal(role, portal) ? home : path;
}

export function currentAppPath(): string {
  if (typeof window === "undefined") return "/candidate";
  return `${window.location.pathname}${window.location.search}`;
}
