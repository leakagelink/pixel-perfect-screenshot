import { Link } from "@tanstack/react-router";
import { CalendarClock, Clock, Gauge, MapPin } from "lucide-react";
import { Pill, VerifiedBadge } from "@/components/common/badges";
import { Button } from "@/components/ui/button";
import type { Gig } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

export function GigCard({ gig }: { gig: Gig }) {
  return (
    <article className="surface tap-card flex flex-col gap-3 p-4 sm:gap-4 sm:p-5 hover:shadow-elegant">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-teal-ink">
            {gig.group} · {gig.kind}
          </p>
          <h3 className="mt-1 text-base font-semibold text-foreground">
            <Link to="/gigs/$gigId" params={{ gigId: gig.id }} className="hover:text-primary">
              {gig.title}
            </Link>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{gig.publisher}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-xl font-bold text-foreground">{formatINR(gig.pay)}</p>
          <p className="text-xs text-muted-foreground">{gig.payUnit}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <VerifiedBadge verified={gig.verified} label="Verified publisher" />
        {gig.popular && <Pill tone="brand">Popular</Pill>}
        {gig.remote && <Pill tone="info">Online</Pill>}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <Clock className="size-4 shrink-0" />
          <span className="truncate">{gig.duration}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <MapPin className="size-4 shrink-0" />
          <span className="truncate">{gig.city}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <Gauge className="size-4 shrink-0" />
          <span className="truncate">{gig.difficulty}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <CalendarClock className="size-4 shrink-0" />
          <span className="truncate">By {formatDate(gig.deadline)}</span>
        </li>
      </ul>
      <p className="text-xs text-muted-foreground">Needs: {gig.requirements.join(" · ")}</p>
      <Button asChild size="sm" variant="secondary" className="mt-auto">
        <Link to="/gigs/$gigId" params={{ gigId: gig.id }}>
          View details
        </Link>
      </Button>
    </article>
  );
}
