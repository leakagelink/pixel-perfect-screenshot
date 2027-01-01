import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { InitialsAvatar, PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { CandidateProfile } from "@/types";
import { ALL } from "@/utils/filters";
import { formatDate } from "@/utils/format";

const STAGES: CandidateProfile["stage"][] = ["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"];

export function PipelinePage() {
  const candidates = useQuery(q.candidates());
  const move = useAction(services.recruitment.setStage, { invalidate: ["recruitment"] });
  return (
    <div className="space-y-5">
      <PageHeader title="Recruitment Pipeline" description="Move candidates between stages as hiring progresses." />
      <Async query={candidates} loading={<LoadingRows />}>
        {(all) => (
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {STAGES.map((stage) => {
              const inStage = all.filter((c) => c.stage === stage);
              return (
                <section key={stage} className="w-64 shrink-0 rounded-2xl bg-muted/60 p-3" aria-label={`${stage} stage`}>
                  <h2 className="mb-3 flex items-center justify-between px-1 text-sm font-semibold text-foreground">{stage}<span className="rounded-full bg-card px-2 py-0.5 text-xs text-muted-foreground">{inStage.length}</span></h2>
                  <ul className="space-y-2">
                    {inStage.map((c) => (
                      <li key={c.id} className="rounded-xl border border-border bg-card p-3 shadow-soft">
                        <div className="flex items-center gap-2"><InitialsAvatar initials={c.initials} className="size-8 rounded-full text-xs" /><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{c.name}</p><p className="truncate text-xs text-muted-foreground">{c.appliedFor}</p></div></div>
                        <Select value={c.stage} onValueChange={(value) => move.mutate({ id: c.id, stage: value as CandidateProfile["stage"] })}>
                          <SelectTrigger aria-label={`Move ${c.name} to stage`} className="mt-2 h-8 w-full text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                      </li>
                    ))}
                    {inStage.length === 0 && <li className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">No candidates</li>}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </Async>
    </div>
  );
}

export function InterviewsPage() {
  const interviews = useQuery(q.recruiterInterviews());
  const [status, setStatus] = useState(ALL);
  const update = useAction(services.recruitment.updateInterview, { invalidate: ["recruitment"], success: "Interview updated" });
  return (
    <div className="space-y-5">
      <PageHeader title="Interviews" description="Invitations you've sent and upcoming interview rounds." />
      <FilterSelect label="Status" className="max-w-56" value={status} options={["Scheduled", "Awaiting confirmation", "Completed"]} onChange={setStatus} />
      <Async query={interviews} loading={<LoadingRows />}>
        {(all) => {
          const visible = all.filter((i) => status === ALL || i.status === status);
          return visible.length === 0 ? <EmptyState icon={CalendarClock} title="No interviews with this status" /> : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visible.map((i) => (
                <li key={i.id} className="surface min-w-0 p-5">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold text-foreground">{i.candidate}</p><p className="truncate text-sm text-muted-foreground">{i.jobTitle} · {i.round}</p></div><StatusBadge status={i.status} /></div>
                  <p className="mt-3 flex items-center gap-2 text-sm text-foreground"><CalendarClock className="size-4 text-muted-foreground" />{formatDate(i.date)}, {i.time} · {i.mode}</p>
                  {i.status !== "Completed" && i.status !== "Cancelled" && <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: i.id, status: "Completed" })}>Mark completed</Button><Button size="sm" variant="ghost" disabled={update.isPending} onClick={() => update.mutate({ id: i.id, status: "Cancelled" })}>Cancel</Button></div>}
                </li>
              ))}
            </ul>
          );
        }}
      </Async>
    </div>
  );
}

export function RecentApplicantsPanel() {
  const candidates = useQuery(q.candidates());
  return (
    <Panel title="Recent applicants">
      <Async query={candidates} loading={<LoadingRows count={4} />}>
        {(all) => (
          <ul className="divide-y divide-border">
            {all.slice(0, 6).map((c) => <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5"><InitialsAvatar initials={c.initials} className="size-9 rounded-full text-xs" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.appliedFor} · {c.city}</span></span><StatusBadge status={c.stage} /></li>)}
          </ul>
        )}
      </Async>
    </Panel>
  );
}
