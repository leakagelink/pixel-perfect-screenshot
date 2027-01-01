import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, Lock, Star, UserX } from "lucide-react";
import { useState } from "react";
import { IllustrativeNote, Pill, StatusBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { DetailList, InitialsAvatar, PageHeader } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { CandidateProfile } from "@/types";
import { formatDate, formatLPA } from "@/utils/format";

export type CandidateView = "applications" | "candidates" | "shortlisted" | "database";

const VIEW: Record<CandidateView, { title: string; description: string; filter: (c: CandidateProfile) => boolean }> = {
  applications: { title: "Applications", description: "People who applied to your open roles.", filter: (c) => c.stage !== "Hired" },
  candidates: { title: "Candidates", description: "Search every candidate in your hiring workspace.", filter: () => true },
  shortlisted: { title: "Shortlisted", description: "Candidates you marked to take forward.", filter: (c) => ["Shortlisted", "Interview", "Offer"].includes(c.stage) },
  database: { title: "Candidate Database", description: "Search candidates for your client requirements. CVs open only with the candidate's consent.", filter: () => true },
};

export function ScheduleInterviewDialog({ candidate, onClose }: { candidate: CandidateProfile | null; onClose: () => void }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const schedule = useAction(services.recruitment.scheduleInterview, { invalidate: ["recruitment", "interviews"], success: "Interview scheduled", onDone: onClose });
  return (
    <Dialog open={candidate !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {candidate && (
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule an interview</DialogTitle><DialogDescription>{candidate.name} · {candidate.appliedFor}</DialogDescription></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="int-date">Date</Label><Input id="int-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="int-time">Time</Label><Input id="int-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={date === "" || time === "" || schedule.isPending} onClick={() => schedule.mutate({ candidateId: candidate.id, date, time, mode: "Video", round: "Interview" })}>Send invitation</Button></DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

function CandidateDrawer({ candidate, onClose, onSchedule }: { candidate: CandidateProfile | null; onClose: () => void; onSchedule: (c: CandidateProfile) => void }) {
  const setStage = useAction(services.recruitment.setStage, { invalidate: ["recruitment"], success: (c) => `${c.name} moved to ${c.stage}`, onDone: onClose });
  const resume = useQuery({ ...q.candidateResume(candidate?.id ?? ""), enabled: Boolean(candidate?.cvConsent && candidate.id) });
  return (
    <Sheet open={candidate !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {candidate && (
          <>
            <SheetHeader><SheetTitle>{candidate.name}</SheetTitle><SheetDescription>{candidate.headline}</SheetDescription></SheetHeader>
            <div className="space-y-5 px-4 pb-8">
              <div className="flex flex-wrap items-center gap-2"><StatusBadge status={candidate.stage} /><Pill tone="info">{candidate.matchScore}% match{env.useMocks ? " (sample)" : ""}</Pill></div>
              <DetailList items={[["City", candidate.city], ["Experience", `${candidate.experienceYears} yrs`], ["Education", candidate.education], ["Expected salary", formatLPA(candidate.expectedSalary)], ["Applied for", candidate.appliedFor], ["Last active", formatDate(candidate.lastActive)]]} />
              <section><h3 className="text-sm font-semibold text-foreground">Skills</h3><div className="mt-2 flex flex-wrap gap-1.5">{candidate.skills.map((s) => <Pill key={s} tone="info">{s}</Pill>)}</div></section>
              <section>
                <h3 className="text-sm font-semibold text-foreground">Resume preview</h3>
                {candidate.cvConsent ? (
                  <div className="mt-2 rounded-xl border border-border p-4 text-sm">
                    <p className="font-semibold text-foreground">{resume.data?.resume.name ?? candidate.name}</p>
                    <p className="text-muted-foreground">{resume.data?.resume.headline ?? candidate.headline} · {resume.data?.resume.city ?? candidate.city}</p>
                    <p className="mt-2 text-muted-foreground">{resume.data?.resume.about || `${candidate.education}. Skills: ${candidate.skills.join(", ")}.`}</p>
                    {resume.data?.coverNote && <p className="mt-2 text-muted-foreground">Note: {resume.data.coverNote}</p>}
                    {resume.data?.phone && <p className="mt-2 text-xs text-muted-foreground">{resume.data.phone}{resume.data.email ? ` · ${resume.data.email}` : ""}</p>}
                  </div>
                ) : (
                  <div className="mt-2 flex gap-3 rounded-xl border border-dashed border-border bg-muted/50 p-4 text-sm text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" /><p>This candidate has not given consent to share their CV. You can still see their profile summary.</p></div>
                )}
              </section>
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button disabled={setStage.isPending || candidate.stage === "Shortlisted"} onClick={() => setStage.mutate({ id: candidate.id, stage: "Shortlisted" })}><Star />Shortlist</Button>
                <Button variant="outline" onClick={() => onSchedule(candidate)}><CalendarPlus />Schedule interview</Button>
                <Button variant="outline" disabled={setStage.isPending || candidate.stage === "Rejected"} onClick={() => setStage.mutate({ id: candidate.id, stage: "Rejected" })}><UserX />Reject</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

/** Candidate search, profile drawer, shortlisting and interview scheduling for employers and consultancies. */
export function CandidateManagementPage({ view }: { view: CandidateView }) {
  const candidates = useQuery(q.candidates());
  const [openId, setOpenId] = useState<string | null>(null);
  const [scheduling, setScheduling] = useState<CandidateProfile | null>(null);
  const config = VIEW[view];
  return (
    <div className="space-y-5">
      <PageHeader title={config.title} description={config.description} />
      {view === "database" && <IllustrativeNote>CV access is consent-dependent: a lock means the candidate has not agreed to share their CV with consultancies.</IllustrativeNote>}
      <Async query={candidates} loading={<LoadingRows />}>
        {(all) => {
          const rows = all.filter(config.filter);
          return rows.length === 0 ? <EmptyState title="No candidates here yet" /> : (
            <>
              <DataTable rows={rows} searchPlaceholder="Search by name, skill, city or role" onRowClick={(c) => setOpenId(c.id)} columns={[
                { key: "name", label: "Candidate", value: (c) => `${c.name} ${c.skills.join(" ")}`, render: (c) => <span className="flex items-center gap-3"><InitialsAvatar initials={c.initials} className="size-9 rounded-full text-xs" /><span className="min-w-0"><span className="block truncate font-medium text-foreground">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.appliedFor}</span></span></span> },
                { key: "city", label: "City", value: (c) => c.city, filterable: true, hideOnMobile: true },
                { key: "exp", label: "Experience", value: (c) => c.experienceYears, render: (c) => `${c.experienceYears} yrs`, hideOnMobile: true },
                { key: "match", label: "Match", value: (c) => c.matchScore, render: (c) => `${c.matchScore}%`, hideOnMobile: true },
                { key: "cv", label: "CV access", value: (c) => (c.cvConsent ? "Consent given" : "No consent"), render: (c) => (c.cvConsent ? <Pill tone="success">Consent given</Pill> : <Pill tone="warning"><Lock className="size-3" />No consent</Pill>), filterable: view === "database", hideOnMobile: true },
                { key: "stage", label: "Stage", value: (c) => c.stage, render: (c) => <StatusBadge status={c.stage} />, filterable: true },
              ]} />
              <CandidateDrawer candidate={all.find((c) => c.id === openId) ?? null} onClose={() => setOpenId(null)} onSchedule={(c) => { setOpenId(null); setScheduling(c); }} />
            </>
          );
        }}
      </Async>
      <ScheduleInterviewDialog candidate={scheduling} onClose={() => setScheduling(null)} />
    </div>
  );
}
