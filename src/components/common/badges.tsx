import { BadgeCheck, FlaskConical, ShieldAlert, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type { Tone } from "@/types";
import { cn } from "@/lib/utils";
import { toneForStatus } from "@/utils/status";

const TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-primary/10 text-primary",
  success: "bg-success/12 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/10 text-destructive",
  brand: "bg-teal/15 text-teal-ink",
};

export function Pill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Status label whose colour is decided centrally in utils/status. */
export function StatusBadge({ status }: { status: string }) {
  return <Pill tone={toneForStatus(status)}>{status}</Pill>;
}

export function VerifiedBadge({
  verified,
  label = "Verified",
}: {
  verified: boolean;
  label?: string;
}) {
  return verified ? (
    <Pill tone="success">
      <BadgeCheck className="size-3.5" />
      {label}
    </Pill>
  ) : (
    <Pill tone="warning">
      <ShieldAlert className="size-3.5" />
      Not verified
    </Pill>
  );
}

/** Marks sample content so it is never mistaken for real data. */
export function DemoBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <Pill tone="warning" className="max-sm:hidden">
      <FlaskConical className="size-3.5" />
      {label}
    </Pill>
  );
}

export function AdFreeBadge() {
  return (
    <Pill tone="brand">
      <Sparkles className="size-3.5" />
      Ad-Free
    </Pill>
  );
}

export function IllustrativeNote({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning max-sm:hidden">
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
      <span>{children ?? "Illustrative sample data for design preview — not real figures."}</span>
    </p>
  );
}
