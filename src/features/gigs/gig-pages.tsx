import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { DemoBadge, Pill, VerifiedBadge } from "@/components/common/badges";
import { DetailList, Panel } from "@/components/common/page";
import { Async, EmptyState } from "@/components/common/states";
import { PublicLayout, PublicPage } from "@/components/layout/public-layout";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import { sessionStore } from "@/services/api/session";
import { currentAppPath } from "@/utils/auth-redirect";
import { formatDate, formatINR } from "@/utils/format";
import { GigSearch, type GigSearchProps } from "./gig-search";

export function PublicGigsPage(props: GigSearchProps) {
  return (
    <PublicPage eyebrow="Find Gigs" title="Earn with microtasks and gigs" lead="Small online tasks, local gigs, digital projects and student opportunities — pick what fits your time.">
      <GigSearch {...props} />
    </PublicPage>
  );
}

export function GigDetailPage({ gigId }: { gigId: string }) {
  const gigQuery = useQuery(q.gig(gigId));
  const navigate = useNavigate();
  const accept = useAction(services.gigs.acceptGig, {
    invalidate: ["tasks"],
    success: "Task added to your active tasks",
    onDone: (task) => void navigate({ to: "/candidate/tasks/$taskId", params: { taskId: task.id } }),
  });
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link to="/gigs" className="text-sm text-muted-foreground hover:text-foreground">← Back to gigs</Link>
        <div className="mt-4">
          <Async query={gigQuery} isEmpty={(gig) => gig === null} empty={<EmptyState title="Gig not found" action={<Button asChild><Link to="/gigs">Browse gigs</Link></Button>} />}>
            {(gig) => gig && (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0 space-y-6">
                  <section className="surface p-6">
                    <p className="text-sm font-medium text-teal-ink">{gig.group} · {gig.category}</p>
                    <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">{gig.title}</h1>
                    <p className="text-sm text-muted-foreground">Published by {gig.publisher}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5"><VerifiedBadge verified={gig.verified} label="Verified publisher" /><Pill>{gig.kind}</Pill>{env.useMocks && <DemoBadge label="Sample listing" />}</div>
                    <div className="mt-6"><DetailList items={[["Payment", `${formatINR(gig.pay)} ${gig.payUnit}`], ["Estimated duration", gig.duration], ["Location", gig.city], ["Difficulty", gig.difficulty], ["Task deadline", formatDate(gig.deadline)], ["Open slots", gig.slots]]} /></div>
                  </section>
                  <Panel title="About this gig"><p className="text-sm leading-relaxed text-muted-foreground">{gig.description}</p></Panel>
                  <Panel title="Requirements"><ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">{gig.requirements.map((r) => <li key={r}>{r}</li>)}</ul></Panel>
                  <Panel title="How it works"><ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">{gig.instructions.map((r) => <li key={r}>{r}</li>)}</ol></Panel>
                </div>
                <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
                  <section className="surface space-y-3 p-5">
                    <p className="font-display text-3xl font-bold text-foreground">{formatINR(gig.pay)} <span className="text-sm font-normal text-muted-foreground">{gig.payUnit}</span></p>
                    <ConfirmDialog
                      trigger={<Button size="lg" className="w-full" disabled={accept.isPending}>Apply for this gig</Button>}
                      title="Take up this gig?"
                      description="It will be added to your active tasks. Payment is released only after the publisher approves your work."
                      confirmLabel="Yes, add to my tasks"
                      onConfirm={() => {
                        if (!sessionStore.getAccessToken()) {
                          void navigate({ to: "/auth/login", search: { redirect: currentAppPath() } });
                          return;
                        }
                        accept.mutate(gig.id);
                      }}
                    />
                    {env.useMocks && (
                      <p className="text-xs text-muted-foreground">Earnings shown in this preview are illustrative and no money is paid.</p>
                    )}
                  </section>
                  <section className="flex gap-3 rounded-xl bg-warning/10 p-4 text-sm text-warning"><ShieldAlert className="mt-0.5 size-5 shrink-0" /><p>Genuine gigs never ask you to pay a joining or security fee.</p></section>
                </aside>
              </div>
            )}
          </Async>
        </div>
      </div>
    </PublicLayout>
  );
}
