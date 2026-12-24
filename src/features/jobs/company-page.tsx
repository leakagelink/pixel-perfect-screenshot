import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, CircleHelp } from "lucide-react";
import { JobCard } from "@/components/cards/job-card";
import { DemoBadge, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { DetailList, InitialsAvatar, Panel } from "@/components/common/page";
import { Async, EmptyState } from "@/components/common/states";
import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useSavedJobs } from "@/hooks/use-saved-jobs";
import { ReportDialog } from "@/features/safety/report-dialog";
import type { TrustStatus } from "@/types";

const TRUST_ICON = { verified: CircleCheck, partial: CircleHelp, unverified: CircleAlert } as const;
const TRUST_LABEL: Record<TrustStatus, string> = { verified: "Confirmed", partial: "Partly confirmed", unverified: "Not confirmed" };
const TRUST_COLOR: Record<TrustStatus, string> = { verified: "text-success", partial: "text-warning", unverified: "text-destructive" };

/** Company page with explainable trust indicators instead of a single opaque score. */
export function CompanyPage({ companyId }: { companyId: string }) {
  const companyQuery = useQuery(q.company(companyId));
  const jobs = useQuery(q.jobs());
  const saved = useSavedJobs();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Async query={companyQuery} isEmpty={(c) => c === null} empty={<EmptyState title="Company not found" action={<Button asChild><Link to="/jobs">Browse jobs</Link></Button>} />}>
          {(company) => company && (
            <div className="space-y-6">
              <section className="surface p-6">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
                  <InitialsAvatar initials={company.initials} className="size-16 text-lg" />
                  <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{company.name}</h1>
                    <p className="text-sm text-muted-foreground">{company.industry} · {company.city}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5"><VerifiedBadge verified={company.verified} label="Verified business" />{env.useMocks && <DemoBadge label="Sample company" />}</div>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{company.about}</p>
                <div className="mt-5"><DetailList items={[["Company size", `${company.size} employees`], ["Founded", company.founded], ["Open roles", company.openRoles], ["Headquarters", company.city]]} /></div>
              </section>

              <Panel title="Company Trust Score" description="We show what has and hasn't been confirmed, so you can judge for yourself." action={<ReportDialog subject={company.name} triggerLabel="Report employer" variant="outline" />}>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {company.trust.map((indicator) => {
                    const Icon = TRUST_ICON[indicator.status];
                    return (
                      <li key={indicator.key} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border p-4">
                        <Icon className={`mt-0.5 size-5 ${TRUST_COLOR[indicator.status]}`} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-foreground">{indicator.label}</p><StatusBadge status={indicator.status} /></div>
                          <p className="mt-1 text-sm text-muted-foreground">{TRUST_LABEL[indicator.status]}. {indicator.detail}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Panel>

              <section>
                <h2 className="mb-3 text-lg font-semibold text-foreground">Open roles</h2>
                <Async query={jobs}>
                  {(all) => {
                    const open = all.filter((job) => job.companyId === company.id);
                    return open.length === 0 ? <EmptyState title="No open roles right now" /> : (
                      <div className="grid gap-4 md:grid-cols-2">{open.map((job) => <JobCard key={job.id} job={job} saved={saved.isSaved(job.id)} onToggleSave={saved.toggle} />)}</div>
                    );
                  }}
                </Async>
              </section>
            </div>
          )}
        </Async>
      </div>
    </PublicLayout>
  );
}
