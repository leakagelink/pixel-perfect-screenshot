import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { AdFreeBadge, Pill } from "@/components/common/badges";
import { cn } from "@/lib/utils";
import type { Plan } from "@/types";
import { formatINR } from "@/utils/format";

export function PlanCard({ plan, current = false, action }: { plan: Plan; current?: boolean; action: ReactNode }) {
  return (
    <article className={cn("surface relative flex flex-col p-6", plan.highlighted && "border-primary shadow-elegant", current && "ring-2 ring-primary")}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
        {plan.highlighted && <Pill tone="info">Most chosen plan</Pill>}
        {current && <Pill tone="success">Selected</Pill>}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="font-display text-4xl font-extrabold text-foreground">{formatINR(plan.price)}</span>
        <span className="text-sm text-muted-foreground">{plan.days > 0 ? `/ ${plan.days} days` : "forever"}</span>
      </p>
      <div className="mt-3 h-6">{plan.adFree && <AdFreeBadge />}</div>
      <ul className="mt-4 flex-1 space-y-2.5 text-sm">
        {plan.includes && <li className="font-medium text-foreground">{plan.includes}, plus:</li>}
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-success" />{feature}</li>
        ))}
      </ul>
      <div className="mt-6">{action}</div>
    </article>
  );
}
