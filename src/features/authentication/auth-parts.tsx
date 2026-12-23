import { Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical } from "lucide-react";
import { useAppState } from "@/app/app-state";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { AppPath } from "@/types/routes";

/** Google-branded button (official logo and colours per Google's identity guidelines). */
export function GoogleButton({
  label,
}: {
  label: "Continue with Google" | "Sign in with Google" | "Sign up with Google";
}) {
  const { theme } = useAppState();
  const google = useAction(() => services.auth.signInWithGoogle());
  const colors =
    theme === "dark"
      ? { background: "#131314", borderColor: "#8E918F", color: "#E3E3E3" }
      : { background: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" };
  return (
    <button
      type="button"
      onClick={() => google.mutate(undefined)}
      disabled={google.isPending}
      style={colors}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border px-3 text-sm font-medium leading-5 disabled:opacity-60"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
        />
      </svg>
      {label}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Honest hand-off: accounts aren't connected yet, so offer the next screen of the flow instead. */
export function PreviewNext({ to, label }: { to: AppPath; label: string }) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-sm">
      <p className="flex items-start gap-2 text-muted-foreground">
        <FlaskConical className="mt-0.5 size-4 shrink-0" />
        Accounts are not connected in this frontend preview, so forms here validate but don't create
        or sign in a real account.
      </p>
      <Link
        to={to}
        className="mt-3 inline-flex items-center gap-1 font-medium text-primary hover:underline"
      >
        {label}
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
