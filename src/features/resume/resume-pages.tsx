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
import { useAction } from "@/hooks/use-action";
import { q } from "@/hooks/queries";
import { services } from "@/services";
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

/** Printable-style resume sheet, reused by Resume, Career Passport and CV Sharing. */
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
  const score = Math.round((applied.length / Math.max(1, SUGGESTIONS.length)) * 100);
  const save = useAction(services.career.savePassport, { invalidate: ["career"], success: "Resume saved" });
  const copyText = async () => {
    const profile = passport.data;
    if (!profile) return;
    const text = [profile.name, headline ?? profile.headline, profile.city, about ?? profile.about, `Skills: ${profile.skills.join(", ")}`].join("\n");
    await navigator.clipboard.writeText(text);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Resume" description="Edit your resume, see the preview update, and copy the text. The Android app cannot download files." actions={<Button variant="outline" onClick={() => void copyText()}><Download />Copy resume text</Button>} />
      <Async query={passport} loading={<LoadingRows />}>
        {(profile) => (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="space-y-6">
              <Panel title="Edit details" description="Changes update the preview instantly.">
                <div className="space-y-4">
                  <div className="space-y-1.5"><Label htmlFor="res-headline">Headline</Label><Input id="res-headline" className="bg-card" value={headline ?? profile.headline} onChange={(e) => setHeadline(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="res-about">Summary</Label><Textarea id="res-about" rows={4} value={about ?? profile.about} onChange={(e) => setAbout(e.target.value)} /></div>
                  <Button disabled={save.isPending} onClick={() => save.mutate({ ...profile, headline: headline ?? profile.headline, about: about ?? profile.about })}>Save resume</Button>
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
              <Panel title="Resume file">
                <p className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground"><FileUp className="size-6 text-primary" />The Android app cannot open a file picker. Keep your resume as text on this page and copy it when you need to share it.</p>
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
                <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" onClick={() => void navigator.clipboard.writeText(`${profile.name}\n${profile.headline}\n${profile.city}\n${profile.about}`)}>Copy profile text</Button></div>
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
  const settings = useQuery(q.account());
  const passport = useQuery(q.passport());
  const save = useAction(services.account.updateSettings, { invalidate: ["account"], success: "CV sharing updated" });
  const [previewOpen, setPreviewOpen] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="CV Sharing" description="Choose who can open your CV. Sharing stays off until you turn it on." actions={<Button variant="outline" onClick={() => setPreviewOpen((v) => !v)} aria-expanded={previewOpen}><Eye />{previewOpen ? "Hide CV preview" : "CV preview"}</Button>} />
      {previewOpen && passport.data && <ResumeSheet profile={passport.data} />}
      <Async query={settings} loading={<LoadingRows />}>
        {(data) => (
          <Panel title="Sharing consent" description="Employers always see the CV of people who applied to their jobs. Consultancies can open a CV only while consultancy sharing is on and the consultancy is verified.">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"><Label htmlFor="consent-companies" className="font-normal">Share my CV with verified employers that match my profile</Label><Switch id="consent-companies" checked={data.cvEmployers} onCheckedChange={(cvEmployers) => save.mutate({ cvEmployers })} /></div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"><Label htmlFor="consent-consultancies" className="font-normal">Share my CV with verified recruitment consultancies</Label><Switch id="consent-consultancies" checked={data.cvConsultancies} onCheckedChange={(cvConsultancies) => save.mutate({ cvConsultancies })} /></div>
            </div>
          </Panel>
        )}
      </Async>
    </div>
  );
}
