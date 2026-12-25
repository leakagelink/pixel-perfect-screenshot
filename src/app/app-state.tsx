import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MEMBERSHIPS_FOR_SALE } from "@/constants/plans";
import type { PlanId, Role, ThemeMode } from "@/types";

/**
 * Preview-only app state: the role being previewed, the selected membership plan and the theme.
 * This is NOT authorization — the backend will own identity and permissions.
 */
interface AppState {
  role: Role;
  planId: PlanId;
  theme: ThemeMode;
  isAdFree: boolean;
  setRole: (role: Role) => void;
  setPlanId: (plan: PlanId) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "app-preview-state";
const AppStateContext = createContext<AppState | null>(null);

interface Stored {
  role?: Role;
  planId?: PlanId;
  theme?: ThemeMode;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("candidate");
  const [planId, setPlanState] = useState<PlanId>("free");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as Stored;
      if (stored.role) setRoleState(stored.role);
      if (MEMBERSHIPS_FOR_SALE && stored.planId) setPlanState(stored.planId);
      else setPlanState("free");
      if (stored.theme) setTheme(stored.theme);
    } catch {
      // Ignore unreadable preview state.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ role, planId, theme }));
  }, [role, planId, theme, loaded]);

  const setRole = useCallback((next: Role) => setRoleState(next), []);
  const setPlanId = useCallback((next: PlanId) => {
    setPlanState(MEMBERSHIPS_FOR_SALE ? next : "free");
  }, []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  const value = useMemo<AppState>(
    () => ({
      role,
      planId: MEMBERSHIPS_FOR_SALE ? planId : "free",
      theme,
      isAdFree: MEMBERSHIPS_FOR_SALE && planId !== "free",
      setRole,
      setPlanId,
      toggleTheme,
    }),
    [role, planId, theme, setRole, setPlanId, toggleTheme],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
