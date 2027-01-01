import { useQuery } from "@tanstack/react-query";
import { CalendarClock, FileBadge, ListChecks, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { IllustrativeNote, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { CITIES } from "@/constants/catalog";
import { RecentApplicantsPanel } from "@/features/recruitment/pipeline-pages";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { Requirement } from "@/types";
import { formatDate, formatLPA } from "@/utils/format";

export function ConsultancyOverviewPage() {
  const requirements = useQuery(q.requirements());
  const candidates = useQuery(q.candidates());
  const interviews = useQuery(q.recruiterInterviews());
  const all = candidates.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Consultancy Overview" description="Client requirements, candidates and placements at a glance." />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid>
        <StatCard label="Open requirements" value={requirements.data?.filter((item) => item.status === "Open").length ?? "–"} icon={ListChecks} />
        <StatCard label="Candidates in database" value={all.length} icon={Users} tone="teal" />
        <StatCard label="Interviews scheduled" value={interviews.data?.filter((i) => i.status !== "Completed").length ?? "–"} icon={CalendarClock} tone="warning" />
        <StatCard label="Placements" value={all.filter((c) => c.stage === "Hired").length} icon={FileBadge} tone="success" />
      </StatGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentApplicantsPanel />
        <Panel title="CV consent overview" description="Candidates appear here only after they allow consultancy CV sharing">
          <p className="mb-2 text-sm text-foreground">{all.filter((c) => c.cvConsent).length} of {all.length} visible candidates have given consent</p>
          <MeterBar value={(all.filter((c) => c.cvConsent).length / Math.max(1, all.length)) * 100} tone="teal" />
          <p className="mt-3 text-sm text-muted-foreground">The candidate database stays empty until your consultancy is verified.</p>
        </Panel>
      </div>
    </div>
  );
}

export function ConsultancyProfilePage() {
  const profile = useQuery(q.consultancyProfile());
  return (
    <div className="space-y-6">
      <PageHeader title="Consultancy Profile" description="Your public profile and verification status." />
      <Async query={profile} loading={<LoadingRows />}>
        {(data) => <ConsultancyForm initial={data} />}
      </Async>
    </div>
  );
}

function ConsultancyForm({ initial }: { initial: { name: string; city: string; about: string; verification: string } | null }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [about, setAbout] = useState(initial?.about ?? "");
  useEffect(() => {
    setName(initial?.name ?? "");
    setCity(initial?.city ?? "");
    setAbout(initial?.about ?? "");
  }, [initial]);
  const save = useAction(services.consultancy.saveProfile, { invalidate: ["consultancy"], success: "Consultancy profile saved" });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={initial?.name || "Consultancy profile"} action={<VerifiedBadge verified={initial?.verification === "Verified"} label={initial?.verification ?? "Pending"} />}>
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); save.mutate({ name, city, about }); }}>
          <TextField label="Consultancy name" value={name} onChange={(e) => setName(e.target.value)} />
          <FilterSelect label="City" includeAll={false} value={city || CITIES[0]} options={CITIES} onChange={setCity} />
          <TextAreaField label="About" rows={5} value={about} onChange={(e) => setAbout(e.target.value)} />
          <Button type="submit" disabled={save.isPending}>Save profile</Button>
        </form>
      </Panel>
      <Panel title="Verification">
        <p className="text-sm text-muted-foreground">
          {initial?.verification === "Verified"
            ? "Your consultancy is verified. You can search candidates who agreed to share their CV."
            : "The NearKaam team reviews new consultancies. Candidate search stays closed until verification is complete."}
        </p>
      </Panel>
    </div>
  );
}

export function RequirementsPage() {
  const requirements = useQuery(q.requirements());
  const [open, setOpen] = useState<Requirement | null>(null);
  const [title, setTitle] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [openings, setOpenings] = useState("1");
  const add = useAction(services.consultancy.addRequirement, { invalidate: ["consultancy"], success: "Requirement saved", onDone: () => setTitle("") });
  const toggle = useAction(services.consultancy.setRequirementStatus, { invalidate: ["consultancy"], success: "Requirement updated" });
  return (
    <div className="space-y-5">
      <PageHeader title="Recruitment Requirements" description="Open positions your clients have asked you to fill." />
      <Panel title="Add a requirement">
        <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_8rem_auto]" onSubmit={(event) => { event.preventDefault(); add.mutate({ title, city, openings: Number(openings) }); }}>
          <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <FilterSelect label="City" includeAll={false} value={city} options={CITIES} onChange={setCity} />
          <TextField label="Openings" type="number" value={openings} onChange={(e) => setOpenings(e.target.value)} />
          <Button type="submit" className="self-end" disabled={add.isPending || title.trim().length < 3}>Add</Button>
        </form>
      </Panel>
      <Async query={requirements} loading={<LoadingRows />}>
        {(all) => all.length === 0 ? <EmptyState title="No requirements yet" /> : (
          <DataTable rows={all} searchPlaceholder="Search requirements" onRowClick={setOpen} columns={[
            { key: "title", label: "Requirement", value: (item) => item.title },
            { key: "city", label: "City", value: (item) => item.city, hideOnMobile: true },
            { key: "positions", label: "Positions", value: (item) => item.openings },
            { key: "created", label: "Added", value: (item) => item.createdOn, render: (item) => formatDate(item.createdOn), hideOnMobile: true },
            { key: "status", label: "Status", value: (item) => item.status, render: (item) => <StatusBadge status={item.status} />, filterable: true },
          ]} />
        )}
      </Async>
      <Sheet open={open !== null} onOpenChange={(value) => { if (!value) setOpen(null); }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <SheetHeader><SheetTitle>{open.title}</SheetTitle><SheetDescription>{open.city}</SheetDescription></SheetHeader>
              <div className="space-y-4 px-4 pb-8">
                <DetailList items={[["Positions", open.openings], ["Added", formatDate(open.createdOn)], ["Status", <StatusBadge key="s" status={open.status} />]]} />
                <Button variant="outline" onClick={() => toggle.mutate({ id: open.id, status: open.status === "Open" ? "Closed" : "Open" })}>
                  {open.status === "Open" ? "Close requirement" : "Reopen requirement"}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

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
              {placed.map((c) => (
                <li key={c.id} className="surface p-5">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold text-foreground">{c.name}</p><p className="truncate text-sm text-muted-foreground">{c.appliedFor} · {formatLPA(c.expectedSalary)}</p></div><StatusBadge status={c.stage} /></div>
                </li>
              ))}
            </ul>
          );
        }}
      </Async>
    </div>
  );
}

export function ActivityPage() {
  const candidates = useQuery(q.candidates());
  const notes = useQuery(q.recruiterNotes());
  const [candidateId, setCandidateId] = useState("");
  const [note, setNote] = useState("");
  const add = useAction(services.consultancy.addNote, { invalidate: ["consultancy"], success: "Note saved", onDone: () => setNote("") });
  const options = (candidates.data ?? []).map((c) => c.name);
  const selected = (candidates.data ?? []).find((c) => c.name === candidateId);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!selected || note.trim().length < 5) return;
    add.mutate({ candidateId: selected.id, body: note.trim() });
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Notes & Activity" description="Recruiter notes and the activity trail for your candidates." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recruiter notes">
          <form className="space-y-3" onSubmit={submit}>
            <FilterSelect label="Candidate" includeAll={false} value={candidateId} options={options} onChange={setCandidateId} />
            <Textarea aria-label="Note" rows={3} placeholder="Write a note (at least 5 characters)" value={note} onChange={(e) => setNote(e.target.value)} />
            <Button type="submit" disabled={!selected || note.trim().length < 5 || add.isPending}>Add note</Button>
          </form>
          <div className="mt-5">
            <Async query={notes} loading={<LoadingRows count={3} />}>
              {(all) => <Timeline entries={all.map((item) => ({ id: item.id, title: `Note on ${item.candidate}`, detail: item.body, date: item.date, tone: "info" as const }))} />}
            </Async>
          </div>
        </Panel>
        <Panel title="Activity history">
          <Async query={candidates} loading={<LoadingRows count={5} />}>
            {(all) => <Timeline entries={all.slice(0, 8).map((c) => ({ id: c.id, title: `${c.name} · ${c.stage}`, detail: `${c.appliedFor} · ${c.city}`, date: c.lastActive, tone: "info" as const }))} />}
          </Async>
        </Panel>
      </div>
    </div>
  );
}
