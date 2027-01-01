import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { env } from "@/config/env";
import { services } from "@/services";
import type { Job } from "@/types";
import { formatDate, formatSalaryRange } from "@/utils/format";

const STEPS = ["The agent recommends a job", "You review the job and what will be shared", "You approve the application", "It is sent to the employer"];

function ReviewDialog({ job, onClose }: { job: Job | null; onClose: () => void }) {
  const [approved, setApproved] = useState(false);
  const [note, setNote] = useState("");
  const apply = useAction((input: { jobId: string; coverNote: string }) => services.jobs.apply(input.jobId, input.coverNote), { invalidate: ["applications"], success: "Approved and recorded", onDone: onClose });
  return (
    <Dialog open={job !== null} onOpenChange={(open) => { if (!open) { onClose(); setApproved(false); setNote(""); } }}>
      {job && (
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>Review before submitting</DialogTitle><DialogDescription>Nothing is sent until you approve.</DialogDescription></DialogHeader>
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-border p-4"><p className="font-semibold text-foreground">{job.title}</p><p className="text-muted-foreground">{job.company} · {job.city} · {formatSalaryRange(job.salaryMin, job.salaryMax)}</p><p className="mt-2 text-muted-foreground">{job.description}</p></div>
            <div className="rounded-xl bg-muted p-4"><p className="font-medium text-foreground">What will be shared</p><ul className="mt-1 list-disc pl-5 text-muted-foreground"><li>Your profile and Career Passport</li><li>Your current resume</li><li>The note below</li></ul></div>
            <div className="space-y-1.5"><Label htmlFor="cover-note">Note to the employer (optional)</Label><Textarea id="cover-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A short line on why you fit this role" /></div>
            <div className="flex items-start gap-2.5"><Checkbox id="approve" checked={approved} onCheckedChange={(v) => setApproved(v === true)} /><Label htmlFor="approve" className="font-normal leading-snug">I have reviewed this job and approve sending my application.</Label></div>
            {env.useMocks && <IllustrativeNote>In this preview the application is recorded locally.</IllustrativeNote>}
          </div>
          <DialogFooter><Button variant="outline" onClick={onClose}>Not now</Button><Button disabled={!approved || apply.isPending} onClick={() => apply.mutate({ jobId: job.id, coverNote: note })}>Approve application</Button></DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function ApplyForMePage() {
  const jobs = useQuery(q.jobs());
  const applications = useQuery(q.applications());
  const [reviewing, setReviewing] = useState<Job | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const appliedIds = new Set((applications.data ?? []).map((a) => a.jobId));

  return (
    <>
      <PageHeader title="Quick Apply" description="Review a suggested job and approve it before anything is sent." />
      <ol className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, i) => <li key={step} className="surface flex items-center gap-3 p-4 text-sm"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span><span className="text-foreground">{step}</span></li>)}
      </ol>
      <div className="space-y-6">
        <Panel title="Recommended applications" description="Waiting for your approval">
          <Async query={jobs} loading={<LoadingRows count={4} />}>
            {(all) => {
              const recommended = [...all].filter((j) => !appliedIds.has(j.id) && !skipped.includes(j.id)).sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
              return recommended.length === 0 ? <EmptyState title="No recommendations right now" description="New suggestions appear as jobs are posted." /> : (
                <ul className="divide-y divide-border">
                  {recommended.map((job) => (
                    <li key={job.id} className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div className="min-w-0"><p className="truncate font-medium text-foreground">{job.title}</p><p className="truncate text-sm text-muted-foreground">{job.company} · {job.city} · {job.matchScore}% match{env.useMocks ? " (sample)" : ""}</p><div className="mt-1.5"><StatusBadge status="Pending" /></div></div>
                      <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => setSkipped((s) => [...s, job.id])}>Skip</Button><Button size="sm" onClick={() => setReviewing(job)}>Review</Button></div>
                    </li>
                  ))}
                </ul>
              );
            }}
          </Async>
        </Panel>
        <Panel title="Application history and tracking">
          <Async query={applications} loading={<LoadingRows />}>
            {(all) => <DataTable rows={all} pageSize={6} searchPlaceholder="Search applications" columns={[
              { key: "job", label: "Job", value: (a) => a.jobTitle },
              { key: "company", label: "Company", value: (a) => a.company, hideOnMobile: true },
              { key: "status", label: "Status", value: (a) => a.status, render: (a) => <StatusBadge status={a.status} />, filterable: true },
              { key: "applied", label: "Applied", value: (a) => a.appliedOn, render: (a) => formatDate(a.appliedOn), hideOnMobile: true },
            ]} />}
          </Async>
        </Panel>
      </div>
      <ReviewDialog job={reviewing} onClose={() => setReviewing(null)} />
    </>
  );
}
