import { Check } from "lucide-react";
import { PIPELINE_STATUSES } from "@/constants/catalog";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types";

const STEPS: ApplicationStatus[] = PIPELINE_STATUSES.filter((s) => s !== "Saved" && s !== "Rejected");

/** Horizontal tracker showing how far an application has progressed. */
export function ApplicationTracker({ status }: { status: ApplicationStatus }) {
  if (status === "Rejected") return <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">This application was not taken forward.</p>;
  const reached = STEPS.indexOf(status);
  return (
    <ol className="no-scrollbar flex gap-1 overflow-x-auto" aria-label={`Application status: ${status}`}>
      {STEPS.map((step, i) => (
        <li key={step} className="flex min-w-20 flex-1 flex-col items-center gap-1.5 text-center">
          <span className={cn("grid size-7 place-items-center rounded-full text-xs font-semibold", i <= reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            {i < reached ? <Check className="size-4" /> : i + 1}
          </span>
          <span className={cn("text-[11px] leading-tight", i === reached ? "font-semibold text-foreground" : "text-muted-foreground")}>{step}</span>
        </li>
      ))}
    </ol>
  );
}
