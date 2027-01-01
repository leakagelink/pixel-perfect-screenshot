import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { services } from "@/services";
import { SESSION_EVENT, sessionStore, type SessionUser } from "@/services/api/session";
import { currentAppPath } from "@/utils/auth-redirect";

const readUser = (): SessionUser | null => (sessionStore.getAccessToken() ? sessionStore.getUser() : null);

/** The signed-in user. `ready` is false during server rendering and the first client render. */
export function useSession() {
  const [state, setState] = useState<{ ready: boolean; user: SessionUser | null }>({ ready: false, user: null });
  useEffect(() => {
    const sync = () => setState({ ready: true, user: readUser() });
    sync();
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return { ready: state.ready, user: state.user, signedIn: state.user !== null };
}

/** Returns a guard: runs the action when signed in, otherwise opens login and comes back here. */
export function useRequireLogin() {
  const navigate = useNavigate();
  return useCallback(
    (action: () => void) => {
      if (sessionStore.getAccessToken()) action();
      else void navigate({ to: "/auth/login", search: { redirect: currentAppPath() } });
    },
    [navigate],
  );
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    try {
      await services.auth.logout();
    } catch {
      // The local session is cleared either way.
    }
    sessionStore.clear();
    queryClient.clear();
    window.location.href = "/";
  }, [queryClient]);
}
