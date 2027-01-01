import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { env } from "@/config/env";
import { cn } from "@/lib/utils";
import { DemoBadge } from "./badges";

export function PageHeader({
  title,
  description,
  actions,
  demo = env.useMocks,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  demo?: boolean;
}) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[1.35rem] font-bold text-foreground sm:text-3xl">{title}</h1>
          {demo && <DemoBadge />}
        </div>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("surface p-4 sm:p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string | number;
  hint?: string | undefined;
  icon?: LucideIcon;
  tone?: "primary" | "teal" | "success" | "warning";
}) {
  const toneClass = {
    primary: "bg-primary/10 text-primary",
    teal: "bg-teal/15 text-teal-ink",
    success: "bg-success/12 text-success",
    warning: "bg-warning/15 text-warning",
  }[tone];
  return (
    <div className="surface flex items-start justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-xs font-medium leading-tight text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">{value}</p>
        {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
      {Icon && (
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", toneClass)}>
          <Icon className="size-4" />
        </span>
      )}
    </div>
  );
}

export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>{children}</div>;
}

export function InitialsAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-xl bg-accent font-display text-sm font-bold text-accent-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line break-words text-sm font-medium text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
