import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { InitialsAvatar, PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { q } from "@/hooks/queries";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types";
import { formatDate } from "@/utils/format";
import { ReportDialog } from "./report-dialog";

const ALERT_STYLE: Record<Tone, string> = { danger: "border-destructive/30 bg-destructive/5 text-destructive", warning: "border-warning/30 bg-warning/10 text-warning", info: "border-primary/30 bg-primary/5 text-primary", success: "", neutral: "", brand: "" };
const GUIDANCE = [
  "Apply only through the platform or the employer's official website.",
  "Check the employer's verification status and trust indicators before sharing documents.",
  "Never pay for registration, training, uniforms, laptops or offer letters.",
  "Be careful with interviews held only on chat apps or from personal email addresses.",
  "Do not share OTPs, UPI PINs, card numbers or full identity document numbers with recruiters.",
  "Report anything that feels wrong — reports are reviewed by the safety team.",
];

export function SafetyPage() {
  const alerts = useQuery(q.scamAlerts());
  const reports = useQuery(q.safetyReports());
  const companies = useQuery(q.companies());
  return (
    <div className="space-y-6">
      <PageHeader title="Job Application Protection" description="Report fake jobs and suspicious employers, check verification status and read safety guidance." actions={<><ReportDialog subject="A job listing" triggerLabel="Report a fake job" variant="default" /><ReportDialog subject="An employer" triggerLabel="Report an employer" variant="outline" /></>} />
      <Async query={alerts} loading={<LoadingRows count={3} />}>
        {(list) => (
          <ul className="grid gap-3 md:grid-cols-3" aria-label="Scam alerts">
            {list.map((a) => <li key={a.id} className={cn("rounded-2xl border p-4", ALERT_STYLE[a.tone])}><p className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-4" />{a.title}</p><p className="mt-1 text-sm text-foreground">{a.body}</p></li>)}
          </ul>
        )}
      </Async>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Employer verification status" description="Tap a company to see what has been confirmed.">
          <Async query={companies} loading={<LoadingRows count={4} />}>
            {(list) => (
              <ul className="divide-y divide-border">
                {list.slice(0, 7).map((c) => (
                  <li key={c.id}><Link to="/companies/$companyId" params={{ companyId: c.id }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:text-primary"><InitialsAvatar initials={c.initials} className="size-9 text-xs" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.industry} · {c.city}</span></span><VerifiedBadge verified={c.verified} /></Link></li>
                ))}
              </ul>
            )}
          </Async>
        </Panel>
        <Panel title="Safety guidance" action={<ShieldCheck className="size-5 text-success" />}>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">{GUIDANCE.map((g) => <li key={g}>{g}</li>)}</ul>
        </Panel>
      </div>
      <Panel title="Report history">
        <Async query={reports} loading={<LoadingRows count={2} />} isEmpty={(r) => r.length === 0} empty={<EmptyState title="You haven't reported anything" />}>
          {(list) => (
            <ul className="divide-y divide-border">
              {list.map((r) => <li key={r.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{r.subject}</p><p className="text-xs text-muted-foreground">{r.type} · {formatDate(r.date)}</p></div><StatusBadge status={r.status} /></li>)}
            </ul>
          )}
        </Async>
      </Panel>
    </div>
  );
}
