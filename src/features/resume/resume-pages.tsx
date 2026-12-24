import { useQuery } from "@tanstack/react-query";
import { Check, Download, Eye, FileUp, Send, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { IllustrativeNote, Pill, StatusBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar, ProgressRing } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { notifyBackendNeeded } from "@/hooks/use-action";
import { q } from "@/hooks/queries";
import type { CareerPassport, PassportEntry } from "@/types";
import { formatDate } from "@/utils/format";
import { toneForStatus } from "@/utils/status";

function EntryList({ title, entries }: { title: string; entries: PassportEntry[] }) {
  return (
    <section>
      <h3 className="border-b border-border pb-1 text-xs font-bold uppercase tracking-wider text-primary">{title}</h3>
      <ul className="mt-2 space-y-2.5">
        {entries.map((e) => <li key={`${e.title}-${e.org}`}><p className="text-sm font-semibold text-foreground">{e.title} <span className="font-normal text-muted-foreground">· {e.org}</span></p><p className="text-xs text-muted-foreground">{e.period} — {e.detail}</p></li>)}
      </ul>
    </section>
  );
}

/** Printable-style resume sheet, reused by Resume, Career Passport and CV Distribution. */
export function ResumeSheet({ profile, headline, about }: { profile: CareerPassport; headline?: string; about?: string }) {
  return (
    <article className="surface space-y-5 p-6 sm:p-8" aria-label="Resume preview">
      <header><h2 className="text-2xl font-bold text-foreground">{profile.name}</h2><p className="text-sm text-muted-foreground">{headline ?? profile.headline} · {profile.city}</p></header>
      <p className="text-sm leading-relaxed text-foreground">{about ?? profile.about}</p>
      <section><h3 className="border-b border-border pb-1 text-xs font-bold uppercase tracking-wider text-primary">Skills</h3><div className="mt-2 flex flex-wrap gap-1.5">{profile.skills.map((s) => <Pill key={s} tone="info">{s}</Pill>)}</div></section>
      <EntryList title="Work experience" entries={profile.experience} />
      <EntryList title="Education" entries={profile.education} />
      <EntryList title="Certifications" entries={profile.certifications} />
    </article>
  );
}

const SUGGESTIONS = [
  "Add a number to your internship work, e.g. invoices processed per week.",
  "Move your skills section above education.",
  "Replace “responsible for” with action verbs such as “reconciled” or “prepared”.",
  "Mention Tally and GST in your headline so recruiters see them first.",
];

export function ResumePage() {
  const passport = useQuery(q.passport());
  const [headline, setHeadline] = useState<string | null>(null);
  const [about, setAbout] = useState<string | null>(null);
  const [applied, setApplied] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const score = Math.round((applied.length / Math.max(1, SUGGESTIONS.length)) * 100);
  return (
    <div className="space-y-6">
      <PageHeader title="Resume" description="Edit your resume, see the preview update, and act on improvement suggestions." actions={<Button variant="outline" onClick={() => notifyBackendNeeded("Downloading a PDF resume")}><Download />Download PDF</Button>} />
      <Async query={passport} loading={<LoadingRows />}>
        {(profile) => (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="space-y-6">
              <Panel title="Edit details" description="Changes update the preview instantly.">
                <div className="space-y-4">
                  <div className="space-y-1.5"><Label htmlFor="res-headline">Headline</Label><Input id="res-headline" className="bg-card" value={headline ?? profile.headline} onChange={(e) => setHeadline(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="res-about">Summary</Label><Textarea id="res-about" rows={4} value={about ?? profile.about} onChange={(e) => setAbout(e.target.value)} /></div>
                </div>
              </Panel>
              <Panel title="Resume improvement" description="Checklist of common resume improvements" action={<Sparkles className="size-4 text-primary" />}>
                <div className="mb-4 flex items-center gap-4"><ProgressRing value={Math.min(100, score)} size={76} label="Checklist progress" /><p className="text-sm text-muted-foreground">This score tracks the checklist on this page. It is not an employer rating.</p></div>
                <ul className="space-y-2">
                  {SUGGESTIONS.map((s) => {
                    const isDone = applied.includes(s);
                    return <li key={s} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-3"><span className={`text-sm ${isDone ? "text-muted-foreground line-through" : "text-foreground"}`}>{s}</span><Button size="sm" variant={isDone ? "secondary" : "outline"} aria-pressed={isDone} onClick={() => setApplied((a) => (isDone ? a.filter((x) => x !== s) : [...a, s]))}>{isDone ? <><Check />Done</> : "Mark done"}</Button></li>;
                  })}
                </ul>
              </Panel>
              <Panel title="Upload a resume file">
                <Label htmlFor="res-file" className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground"><FileUp className="size-6 text-primary" />{fileName ?? "Choose a PDF or Word file"}<span className="text-xs">{env.useMocks ? "The file stays on your device in this preview." : "The selected file name is shown here. PDF download is not available yet."}</span></Label>
                <input id="res-file" type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
              </Panel>
            </div>
            <ResumeSheet profile={profile} {...(headline !== null ? { headline } : {})} {...(about !== null ? { about } : {})} />
          </div>
        )}
      </Async>
    </div>
  );
}

export function PassportPage() {
  const passport = useQuery(q.passport());
  const assessments = useQuery(q.assessments());
  const [shareOpen, setShareOpen] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="Career Passport" description="Your verified professional profile in one shareable page." actions={<Button onClick={() => setShareOpen((v) => !v)} aria-expanded={shareOpen}><Share2 />{shareOpen ? "Hide share preview" : "Share profile"}</Button>} />
      <Async query={passport} loading={<LoadingRows />}>
        {(profile) => (
          <>
            {shareOpen && (
              <Panel title="Shareable profile preview" description="This is what a recruiter sees when you share your passport.">
                <div className="rounded-2xl bg-navy p-6 text-navy-foreground">
                  <p className="font-display text-xl font-bold">{profile.name}</p><p className="text-sm text-navy-foreground/75">{profile.headline} · {profile.city}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">{profile.skills.map((s) => <span key={s} className="rounded-full bg-navy-foreground/10 px-2.5 py-0.5 text-xs">{s}</span>)}</div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" onClick={() => notifyBackendNeeded("Creating a public profile link")}>Copy profile link</Button></div>
              </Panel>
            )}
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <ResumeSheet profile={profile} />
              <div className="space-y-6">
                <Panel title="Assessment scores">
                  <ul className="space-y-3">{(assessments.data ?? []).filter((a) => a.score !== null).slice(0, 5).map((a) => <li key={a.id}><div className="mb-1 flex justify-between text-sm"><span className="text-foreground">{a.name}</span><span className="font-semibold text-foreground">{a.score}%</span></div><MeterBar value={a.score ?? 0} tone="teal" /></li>)}</ul>
                  {env.useMocks && <div className="mt-3"><IllustrativeNote>Sample scores.</IllustrativeNote></div>}
                </Panel>
                <Panel title="Portfolio"><ul className="space-y-3">{profile.portfolio.map((p) => <li key={p.title} className="rounded-xl border border-border p-3"><p className="text-sm font-semibold text-foreground">{p.title}</p><p className="text-xs text-muted-foreground">{p.org} · {p.period} — {p.detail}</p></li>)}</ul></Panel>
                <Panel title="Employment history"><Timeline entries={profile.experience.map((e, i) => ({ id: `emp-${i}`, title: `${e.title} · ${e.org}`, detail: e.period, date: i === 0 ? "2025-06-30" : "2024-12-31", tone: "info" as const }))} /></Panel>
              </div>
            </div>
          </>
        )}
      </Async>
    </div>
  );
}

export function CvDistributionPage() {
  const distribution = useQuery(q.cvDistribution());
  const passport = useQuery(q.passport());
  const [consent, setConsent] = useState({ companies: true, consultancies: false });
  const [previewOpen, setPreviewOpen] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="CV Distribution" description="Where your CV has been shared, and how recruiters responded." actions={<Button variant="outline" onClick={() => setPreviewOpen((v) => !v)} aria-expanded={previewOpen}><Eye />{previewOpen ? "Hide CV preview" : "CV preview"}</Button>} />
      {env.useMocks && <IllustrativeNote>Illustrative sample data only. No CV has actually been shared with any company or consultancy from this preview.</IllustrativeNote>}
      <Async query={distribution} loading={<LoadingRows />}>
        {(items) => {
          const count = (...s: string[]) => items.filter((i) => s.includes(i.status)).length;
          const sharedCount = items.length - count("Queued");
          return (
            <>
              <StatGrid>
                <StatCard label="Target companies" value={items.filter((i) => i.targetType === "Company").length} icon={Send} />
                <StatCard label="Recruitment consultancies" value={items.filter((i) => i.targetType === "Consultancy").length} icon={Send} tone="teal" />
                <StatCard label="Recruiter responses" value={count("Responded", "Interview invite")} tone="success" icon={Check} />
                <StatCard label="Interview invitations" value={count("Interview invite")} tone="warning" icon={Check} />
              </StatGrid>
              <Panel title="Distribution progress" description={`${sharedCount} of ${items.length} targets reached`}><MeterBar value={(sharedCount / Math.max(1, items.length)) * 100} tone="teal" /></Panel>
              {previewOpen && passport.data && <ResumeSheet profile={passport.data} />}
              <Panel title="Sharing consent" description="Your CV is shared only with the groups you allow. You can change this at any time.">
                <div className="space-y-3">
                  {([["companies", "Share my CV with verified employers that match my profile"], ["consultancies", "Share my CV with verified recruitment consultancies"]] as const).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"><Label htmlFor={`consent-${key}`} className="font-normal">{label}</Label><Switch id={`consent-${key}`} checked={consent[key]} onCheckedChange={(v) => setConsent((c) => ({ ...c, [key]: v }))} /></div>
                  ))}
                </div>
              </Panel>
              <Panel title="Targeted recruiter outreach">
                <DataTable rows={items} pageSize={6} searchPlaceholder="Search companies and consultancies" columns={[
                  { key: "target", label: "Shared with", value: (i) => i.target },
                  { key: "type", label: "Type", value: (i) => i.targetType, filterable: true, hideOnMobile: true },
                  { key: "city", label: "City", value: (i) => i.city, hideOnMobile: true },
                  { key: "date", label: "Date shared", value: (i) => i.sharedOn, render: (i) => (i.status === "Queued" ? "—" : formatDate(i.sharedOn)), hideOnMobile: true },
                  { key: "status", label: "Status", value: (i) => i.status, render: (i) => <StatusBadge status={i.status} />, filterable: true },
                  { key: "response", label: "Response", value: (i) => i.response ?? "—", hideOnMobile: true },
                ]} />
              </Panel>
              <Panel title="Distribution activity timeline">
                <Timeline entries={items.filter((i) => i.status !== "Queued").slice(0, 6).map((i) => ({ id: i.id, title: `${i.status}: ${i.target}`, detail: i.response ?? `${i.targetType} in ${i.city}`, date: i.sharedOn, tone: toneForStatus(i.status) }))} />
              </Panel>
            </>
          );
        }}
      </Async>
    </div>
  );
}
