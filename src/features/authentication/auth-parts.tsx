import { Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical } from "lucide-react";
import type { AppPath } from "@/types/routes";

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
