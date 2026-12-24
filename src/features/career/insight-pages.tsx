import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { useState } from "react";
import { BarsChart } from "@/components/charts/charts";
import { IllustrativeNote, Pill } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar, ProgressRing } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { formatDate, formatLPA } from "@/utils/format";

export function DiagnosisPage() {
  const diagnosis = useQuery(q.diagnosis());
  return (
    <div className="space-y-6">
      <PageHeader title="Why Am I Not Getting Hired?" description="A career diagnosis across your resume, skills, experience, salary expectations and applications." />
      {env.useMocks && <IllustrativeNote>These are example insights for the design preview. A real diagnosis will be generated from your actual profile and applications.</IllustrativeNote>}
      <Async query={diagnosis} loading={<LoadingRows />}>
        {(factors) => {
          const overall = Math.round(factors.reduce((sum, f) => sum + f.score, 0) / Math.max(1, factors.length));
          const weakest = [...factors].sort((a, b) => a.score - b.score).slice(0, 2);
          return (
            <>
              <Panel>
                <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                  <ProgressRing value={overall} size={120} label="Overall hiring readiness" />
                  <div><h2 className="text-lg font-semibold text-foreground">Overall hiring readiness{env.useMocks ? " (example)" : ""}</h2><p className="mt-1 text-sm text-muted-foreground">Biggest opportunities: {weakest.map((f) => f.label.toLowerCase()).join(" and ")}. Fixing these first is likely to help most.</p></div>
                </div>
              </Panel>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {factors.map((factor) => (
                  <article key={factor.key} className="surface p-5">
                    <div className="flex items-center justify-between gap-3"><h3 className="font-semibold text-foreground">{factor.label}</h3><span className="font-display text-lg font-bold text-foreground">{factor.score}</span></div>
                    <div className="my-3"><MeterBar value={factor.score} tone={factor.score >= 70 ? "success" : factor.score >= 55 ? "primary" : "warning"} /></div>
                    <p className="text-sm text-muted-foreground">{factor.summary}</p>
                    <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Improvement suggestions</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground">{factor.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
                  </article>
                ))}
              </div>
            </>
          );
        }}
      </Async>
    </div>
  );
}

export function SalaryPage() {
  const benchmarks = useQuery(q.salary());
  const [role, setRole] = useState("Accountant");
  const [city, setCity] = useState("Indore");
  const [experience, setExperience] = useState("0-2 yrs");
  const [skill, setSkill] = useState("None");
  const SKILL_PREMIUM: Record<string, number> = { None: 0, "GST filing": 8, "Advanced Excel": 6, "English fluency": 5, "SQL": 10 };
  return (
    <div className="space-y-6">
      <PageHeader title="Salary Reality Check" description="Compare estimated salaries by role, location, experience, industry and skills." />
      <IllustrativeNote>Salary figures are estimates for comparison. They are not a guaranteed offer or a live market survey.</IllustrativeNote>
      <Async query={benchmarks} loading={<LoadingRows />}>
        {(all) => {
          const roles = Array.from(new Set(all.map((b) => b.role)));
          const cities = Array.from(new Set(all.map((b) => b.city)));
          const match = all.find((b) => b.role === role && b.city === city && b.experience === experience);
          const premium = 1 + (SKILL_PREMIUM[skill] ?? 0) / 100;
          const adj = (value: number) => Math.round(value * premium);
          return (
            <>
              <div className="surface grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect label="Job role" includeAll={false} value={role} options={roles} onChange={setRole} />
                <FilterSelect label="Location" includeAll={false} value={city} options={cities} onChange={setCity} />
                <FilterSelect label="Experience" includeAll={false} value={experience} options={["0-2 yrs", "3-5 yrs", "6-10 yrs"]} onChange={setExperience} />
                <FilterSelect label="Key skill" includeAll={false} value={skill} options={Object.keys(SKILL_PREMIUM)} onChange={setSkill} />
              </div>
              {match ? (
                <>
                  <StatGrid className="lg:grid-cols-4">
                    <StatCard label="Lower range" value={formatLPA(adj(match.low))} />
                    <StatCard label="Typical (median)" value={formatLPA(adj(match.median))} tone="success" />
                    <StatCard label="Upper range" value={formatLPA(adj(match.high))} />
                    <StatCard label="Industry" value={match.industry} hint={skill === "None" ? "No skill premium applied" : `+${SKILL_PREMIUM[skill]}% for ${skill}`} />
                  </StatGrid>
                  <div className="grid gap-6 lg:grid-cols-2">
                    <Panel title={`${role} by city`} description={`Median salary, ${experience} (₹ thousand per year)`}>
                      <BarsChart data={all.filter((b) => b.role === role && b.experience === experience).map((b) => ({ label: b.city, value: Math.round(adj(b.median) / 1000) }))} label="Median (₹K)" />
                    </Panel>
                    <Panel title={`${role} in ${city} by experience`} description="Median salary (₹ thousand per year)">
                      <BarsChart data={all.filter((b) => b.role === role && b.city === city).map((b) => ({ label: b.experience, value: Math.round(adj(b.median) / 1000) }))} label="Median (₹K)" />
                    </Panel>
                  </div>
                  <Panel title={`Roles in ${city}`} description={`Across industries, ${experience}`}>
                    <ul className="divide-y divide-border">{all.filter((b) => b.city === city && b.experience === experience).map((b) => <li key={b.role} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 text-sm"><span className="text-foreground">{b.role} <span className="text-muted-foreground">· {b.industry}</span></span><span className="font-medium text-foreground">{formatLPA(b.low)} – {formatLPA(b.high)}</span></li>)}</ul>
                  </Panel>
                </>
              ) : <EmptyState title="No estimate for this combination" />}
            </>
          );
        }}
      </Async>
    </div>
  );
}

export function RejectionRecoveryPage() {
  const rejections = useQuery(q.rejections());
  const jobs = useQuery(q.jobs());
  return (
    <div className="space-y-6">
      <PageHeader title="Rejection Recovery" description="A rejection is information. Here is what to do with it." />
      <section className="flex gap-4 rounded-2xl bg-accent p-5 text-accent-foreground"><HeartHandshake className="size-6 shrink-0" /><p className="text-sm">Most people hear several no's before a yes. Each one below comes with a next step you can take today.</p></section>
      <Async query={rejections} loading={<LoadingRows />} isEmpty={(r) => r.length === 0} empty={<EmptyState title="No rejections recorded" />}>
        {(list) => (
          <>
            <ul className="space-y-4">
              {list.map((r) => (
                <li key={r.id} className="surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold text-foreground">{r.jobTitle}</h3><p className="text-sm text-muted-foreground">{r.company} · {formatDate(r.date)}</p></div><Pill tone="neutral">Stopped at: {r.stage}</Pill></div>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div><h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Employer feedback</h4><p className="mt-1.5 text-sm text-foreground">{r.feedback ?? "The employer did not share feedback."}</p></div>
                    <div><h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Suggested improvements</h4><ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-foreground">{r.improvements.map((i) => <li key={i}>{i}</li>)}</ul></div>
                    <div><h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Skill recommendations</h4><div className="mt-1.5 flex flex-wrap gap-1.5">{r.skills.map((s) => <Pill key={s} tone="info">{s}</Pill>)}</div></div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Panel className="min-w-0" title="Alternative jobs" description="Similar roles that are still open">
                <ul className="divide-y divide-border">{(jobs.data ?? []).filter((j) => j.level === "Fresher").slice(0, 5).map((j) => <li key={j.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><Link to="/jobs/$jobId" params={{ jobId: j.id }} className="min-w-0 truncate font-medium text-foreground hover:text-primary">{j.title} · {j.company}</Link><span className="shrink-0 text-muted-foreground">{j.city}</span></li>)}</ul>
              </Panel>
              <Panel title="Interview preparation" description="Most of your rejections were after the first conversation.">
                <p className="text-sm text-muted-foreground">Practise answering out loud with a timer, then review the feedback for each question.</p>
                <div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link to="/candidate/interview">Open Interview Simulator<ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/candidate/assessments">Take an assessment</Link></Button></div>
              </Panel>
            </div>
          </>
        )}
      </Async>
    </div>
  );
}
