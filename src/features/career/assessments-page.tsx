import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Clock, ListChecks } from "lucide-react";
import { useState } from "react";
import { BarsChart } from "@/components/charts/charts";
import { IllustrativeNote, Pill } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel } from "@/components/common/page";
import { MeterBar, ProgressRing } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { notifyBackendNeeded } from "@/hooks/use-action";
import { q } from "@/hooks/queries";
import type { Assessment } from "@/types";
import { ALL } from "@/utils/filters";
import { formatDate } from "@/utils/format";

const STRONG = 70;
const RECOMMENDED_SKILLS = ["GST filing", "Advanced Excel (pivot tables)", "Business email writing", "Typing speed (35+ wpm)"];

export function AssessmentsPage() {
  const assessments = useQuery(q.assessments());
  const jobs = useQuery(q.jobs());
  const [category, setCategory] = useState(ALL);
  return (
    <div className="space-y-6">
      <PageHeader title="Skill Assessments" description="Show employers what you can do, and find out which skills to improve." />
      {env.useMocks && <IllustrativeNote>Scores shown are sample results, not real assessments.</IllustrativeNote>}
      <Async query={assessments} loading={<LoadingRows />}>
        {(all) => {
          const taken = all.filter((a): a is Assessment & { score: number; takenOn: string } => a.score !== null && a.takenOn !== null);
          const average = taken.length ? Math.round(taken.reduce((s, a) => s + a.score, 0) / taken.length) : 0;
          const strengths = taken.filter((a) => a.score >= STRONG);
          const weaknesses = taken.filter((a) => a.score < STRONG);
          const visible = all.filter((a) => category === ALL || a.category === category);
          return (
            <>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <Panel title="Overall skill score">
                  <div className="flex items-center gap-5"><ProgressRing value={average} size={112} label="Overall skill score" /><p className="text-sm text-muted-foreground">Average across {taken.length} completed assessments.</p></div>
                </Panel>
                <Panel title="Scores by assessment"><BarsChart height={200} data={taken.map((a) => ({ label: a.name.split(" ")[0] ?? a.name, value: a.score }))} label="Score" /></Panel>
              </div>
              <div className="grid gap-6 lg:grid-cols-3">
                <Panel title="Strengths"><ul className="space-y-3">{strengths.map((a) => <li key={a.id}><div className="mb-1 flex justify-between text-sm"><span className="text-foreground">{a.name}</span><span className="font-semibold text-success">{a.score}%</span></div><MeterBar value={a.score} tone="success" /></li>)}</ul></Panel>
                <Panel title="Weaknesses"><ul className="space-y-3">{weaknesses.map((a) => <li key={a.id}><div className="mb-1 flex justify-between text-sm"><span className="text-foreground">{a.name}</span><span className="font-semibold text-warning">{a.score}%</span></div><MeterBar value={a.score} tone="warning" /></li>)}</ul></Panel>
                <Panel title="Recommended skills"><ul className="flex flex-wrap gap-2">{RECOMMENDED_SKILLS.map((s) => <li key={s}><Pill tone="info">{s}</Pill></li>)}</ul></Panel>
              </div>
              <section>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><h2 className="text-lg font-semibold text-foreground">All assessments</h2><FilterSelect label="Category" className="sm:w-52" value={category} options={["Aptitude", "Communication", "Technical", "Business", "Industry"]} onChange={setCategory} /></div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {visible.map((a) => (
                    <article key={a.id} className="surface flex flex-col p-5">
                      <Pill tone="brand" className="w-fit">{a.category}</Pill>
                      <h3 className="mt-3 font-semibold text-foreground">{a.name}</h3>
                      <p className="mt-2 flex gap-4 text-sm text-muted-foreground"><span className="inline-flex items-center gap-1"><Clock className="size-4" />{a.minutes} min</span><span className="inline-flex items-center gap-1"><ListChecks className="size-4" />{a.questions} questions</span></p>
                      <p className="mt-3 flex-1 text-sm text-muted-foreground">{a.score !== null && a.takenOn ? <>Last score <span className="font-semibold text-foreground">{a.score}%</span> on {formatDate(a.takenOn)}</> : "Not taken yet"}</p>
                      <Button className="mt-4" variant={a.score === null ? "default" : "outline"} onClick={() => notifyBackendNeeded("Taking assessments")}>{a.score === null ? "Start assessment" : "Retake"}</Button>
                    </article>
                  ))}
                </div>
              </section>
              <Panel title="Assessment history">
                <ul className="divide-y divide-border">{taken.map((a) => <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="text-foreground">{a.name}</span><span className="text-muted-foreground">{formatDate(a.takenOn)} · <span className="font-semibold text-foreground">{a.score}%</span></span></li>)}</ul>
              </Panel>
              <Panel title="Matching job opportunities" description="Roles that use your strongest skills">
                <ul className="divide-y divide-border">
                  {(jobs.data ?? []).filter((j) => j.skills.some((s) => /excel|communication|tally/i.test(s))).slice(0, 4).map((j) => (
                    <li key={j.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><Link to="/jobs/$jobId" params={{ jobId: j.id }} className="min-w-0 truncate font-medium text-foreground hover:text-primary">{j.title} · {j.company}</Link><span className="shrink-0 text-muted-foreground">{j.city}</span></li>
                  ))}
                </ul>
              </Panel>
            </>
          );
        }}
      </Async>
    </div>
  );
}
