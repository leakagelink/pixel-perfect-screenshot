/** Keep post-login navigation on this site, and never send the user back to an auth screen. */
export function safePostLoginPath(value: string | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/auth")) {
    return fallback;
  }
  return value;
}

export function currentAppPath(): string {
  if (typeof window === "undefined") return "/candidate";
  return `${window.location.pathname}${window.location.search}`;
}
