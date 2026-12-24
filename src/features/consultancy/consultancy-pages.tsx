import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, CalendarClock, Circle, FileBadge, ListChecks, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { IllustrativeNote, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { BRAND, DEMO_TODAY } from "@/constants/brand";
import { RecentApplicantsPanel } from "@/features/recruitment/pipeline-pages";
import { q } from "@/hooks/queries";
import { notifyBackendNeeded } from "@/hooks/use-action";
import type { Job, TimelineEntry } from "@/types";
import { formatDate, formatLPA, formatSalaryRange } from "@/utils/format";

const requirementStatus = (job: Job): string => (job.openings > 0 ? "Open" : "Closed");

export function ConsultancyOverviewPage() {
  const jobs = useQuery(q.jobs());
  const candidates = useQuery(q.candidates());
  const interviews = useQuery(q.interviews());
  const all = candidates.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Consultancy Overview" description="Client requirements, candidates and placements at a glance." />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid>
        <StatCard label="Open requirements" value={jobs.data?.filter((j) => requirementStatus(j) !== "Closed").length ?? "–"} icon={ListChecks} />
        <StatCard label="Candidates in database" value={all.length} icon={Users} tone="teal" />
        <StatCard label="Interviews scheduled" value={interviews.data?.filter((i) => i.status !== "Completed").length ?? "–"} icon={CalendarClock} tone="warning" />
        <StatCard label="Placements" value={all.filter((c) => c.stage === "Hired").length} icon={FileBadge} tone="success" />
      </StatGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentApplicantsPanel />
        <Panel title="CV consent overview" description="How many candidates allow consultancies to view their CV">
          <p className="mb-2 text-sm text-foreground">{all.filter((c) => c.cvConsent).length} of {all.length} candidates have given consent</p>
          <MeterBar value={(all.filter((c) => c.cvConsent).length / Math.max(1, all.length)) * 100} tone="teal" />
          <p className="mt-3 text-sm text-muted-foreground">Profiles without consent show a summary only. Candidates can change this in their settings at any time.</p>
        </Panel>
      </div>
    </div>
  );
}

const VERIFICATION = [
  { label: "Business registration document", done: true },
  { label: "GST registration", done: true },
  { label: "Office address proof", done: true },
  { label: "Authorised signatory ID", done: false },
  { label: "Client reference check", done: false },
];

export function ConsultancyProfilePage() {
  const done = VERIFICATION.filter((v) => v.done).length;
  return (
    <div className="space-y-6">
      <PageHeader title="Consultancy Profile" description="Your public profile and verification status." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={env.useMocks ? "TalentBridge Consultants (sample)" : "Consultancy profile"} action={<VerifiedBadge verified={false} />}>
          {env.useMocks ? (
            <DetailList items={[["Specialisation", "Finance, sales and support hiring"], ["Head office", "Indore"], ["Recruiters", "8"], ["Operating since", "2014"], ["Cities served", "Indore, Bhopal, Pune, Mumbai"], ["Contact", "Placeholder contact"]]} />
          ) : (
            <p className="text-sm text-muted-foreground">Your consultancy details appear here after the profile is saved. Email {BRAND.supportEmail} if you need help updating them.</p>
          )}
          <Button variant="outline" className="mt-5" onClick={() => notifyBackendNeeded("Editing the consultancy profile")}>Edit profile</Button>
        </Panel>
        <Panel title="Verification" description={`${done} of ${VERIFICATION.length} steps complete`}>
          <MeterBar value={(done / VERIFICATION.length) * 100} tone="success" />
          <ul className="mt-4 space-y-3">
            {VERIFICATION.map((v) => (
              <li key={v.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-foreground">{v.done ? <BadgeCheck className="size-4 text-success" /> : <Circle className="size-4 text-muted-foreground" />}{v.label}</span>
                {v.done ? <StatusBadge status="Verified" /> : <Button size="sm" variant="outline" onClick={() => notifyBackendNeeded("Uploading verification documents")}>Upload</Button>}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export function RequirementsPage() {
  const jobs = useQuery(q.jobs());
  const [open, setOpen] = useState<Job | null>(null);
  return (
    <div className="space-y-5">
      <PageHeader title="Recruitment Requirements" description="Open positions your clients have asked you to fill." />
      <Async query={jobs} loading={<LoadingRows />}>
        {(all) => (
          <DataTable rows={all.slice(0, 20)} searchPlaceholder="Search requirements" onRowClick={setOpen} columns={[
            { key: "title", label: "Requirement", value: (j) => j.title },
            { key: "client", label: "Client", value: (j) => j.company, filterable: true, hideOnMobile: true },
            { key: "city", label: "City", value: (j) => j.city, hideOnMobile: true },
            { key: "positions", label: "Positions", value: (j) => j.openings },
            { key: "deadline", label: "Fill by", value: (j) => j.deadline, render: (j) => formatDate(j.deadline), hideOnMobile: true },
            { key: "status", label: "Status", value: requirementStatus, render: (j) => <StatusBadge status={requirementStatus(j)} />, filterable: true },
          ]} />
        )}
      </Async>
      <Sheet open={open !== null} onOpenChange={(o) => { if (!o) setOpen(null); }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {open && (<>
            <SheetHeader><SheetTitle>{open.title}</SheetTitle><SheetDescription>{open.company} · {open.city}</SheetDescription></SheetHeader>
            <div className="space-y-4 px-4 pb-8">
              <DetailList items={[["Positions", open.openings], ["Salary", formatSalaryRange(open.salaryMin, open.salaryMax)], ["Education", open.education], ["Skills", open.skills.join(", ")], ["Fill by", formatDate(open.deadline)], ["Status", <StatusBadge key="s" status={requirementStatus(open)} />]]} />
              <p className="text-sm text-muted-foreground">{open.description}</p>
              <Button onClick={() => notifyBackendNeeded("Submitting candidates to a client")}>Submit candidates</Button>
            </div>
          </>)}
        </SheetContent>
      </Sheet>
    </div>
  );
}

const JOINING = ["Offer accepted", "Documents pending", "Joining date confirmed", "Joined"];

export function PlacementsPage() {
  const candidates = useQuery(q.candidates());
  return (
    <div className="space-y-5">
      <PageHeader title="Placement Tracking" description="Follow each placement from offer to joining." />
      <Async query={candidates} loading={<LoadingRows />}>
        {(all) => {
          const placed = all.filter((c) => c.stage === "Offer" || c.stage === "Hired");
          return placed.length === 0 ? <EmptyState icon={FileBadge} title="No placements yet" /> : (
            <ul className="grid gap-4 md:grid-cols-2">
              {placed.map((c, i) => {
                const reached = c.stage === "Hired" ? 3 : 0;
                return (
                  <li key={c.id} className="surface p-5">
                    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold text-foreground">{c.name}</p><p className="truncate text-sm text-muted-foreground">{c.appliedFor} · {formatLPA(c.expectedSalary)}</p></div><StatusBadge status={c.stage} /></div>
                    <ol className="mt-4 space-y-2">{JOINING.map((step, s) => <li key={step} className="flex items-center gap-2 text-sm"><span className={`size-2.5 rounded-full ${s <= reached ? "bg-success" : "bg-muted"}`} /><span className={s <= reached ? "text-foreground" : "text-muted-foreground"}>{step}</span></li>)}</ol>
                  </li>
                );
              })}
            </ul>
          );
        }}
      </Async>
    </div>
  );
}

export function ActivityPage() {
  const candidates = useQuery(q.candidates());
  const [candidate, setCandidate] = useState("");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<TimelineEntry[]>([
    { id: "n1", title: "Note on Priya Nair", detail: "Strong communication. Prefers roles within Pune city limits.", date: "2026-12-20", tone: "info" },
    { id: "n2", title: "Note on Rohit Verma", detail: "Available to join in 15 days. Shared updated CV.", date: "2026-12-18", tone: "info" },
  ]);
  const names = (candidates.data ?? []).map((c) => c.name);
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!candidate || note.trim().length < 5) return;
    setNotes((n) => [{ id: `n-${n.length + 1}-${candidate}`, title: `Note on ${candidate}`, detail: note.trim(), date: DEMO_TODAY, tone: "brand" }, ...n]);
    setNote("");
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Notes & Activity" description="Recruiter notes and the activity trail for your candidates." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recruiter notes" description={env.useMocks ? "Notes are kept only in this preview." : "Notes stay on this device until consultancy notes are saved on the server."}>
          <form className="space-y-3" onSubmit={add}>
            <FilterSelect label="Candidate" includeAll={false} value={candidate} options={names} onChange={setCandidate} />
            <Textarea aria-label="Note" rows={3} placeholder="Write a note (at least 5 characters)" value={note} onChange={(e) => setNote(e.target.value)} />
            <Button type="submit" disabled={!candidate || note.trim().length < 5}>Add note</Button>
          </form>
          <div className="mt-5"><Timeline entries={notes} /></div>
        </Panel>
        <Panel title="Activity history">
          <Async query={candidates} loading={<LoadingRows count={5} />}>
            {(all) => <Timeline entries={all.slice(0, 8).map((c) => ({ id: c.id, title: `${c.name} moved to ${c.stage}`, detail: `${c.appliedFor} · ${c.city}`, date: c.lastActive, tone: "info" as const }))} />}
          </Async>
        </Panel>
      </div>
    </div>
  );
}
