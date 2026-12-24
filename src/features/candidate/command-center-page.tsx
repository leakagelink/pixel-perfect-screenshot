import { useQuery } from "@tanstack/react-query";
import { Award, CalendarClock, ClipboardCheck, Eye, MessageSquareReply, Star, Target, UserCheck } from "lucide-react";
import { useState } from "react";
import { BarsChart, DonutChart } from "@/components/charts/charts";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { Checkbox } from "@/components/ui/checkbox";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";
import { applicationTimeline, careerStats, pipelineCounts } from "@/utils/pipeline";

const IMPROVEMENT_TASKS = ["Upload an updated resume", "Take two skill assessments", "Complete one mock interview", "Add a certification to your Career Passport", "Turn on job alerts for your city"];

export function CommandCenterPage() {
  const applications = useQuery(q.applications());
  const interviews = useQuery(q.interviews());
  const jobs = useQuery(q.jobs());
  const weekly = useQuery(q.weeklyActivity());
  const [done, setDone] = useState<string[]>([]);
  const stats = careerStats(applications.data ?? []);
  const pipeline = pipelineCounts(applications.data ?? []);
  const max = Math.max(1, ...pipeline.map((p) => p.value));
  const progress = Math.round((done.length / IMPROVEMENT_TASKS.length) * 100);

  return (
    <div className="space-y-6">
      <PageHeader title="Career Command Center" description="One view of your matches, applications, interviews and offers." />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid>
        <StatCard label="Total job matches" value={jobs.data?.filter((j) => j.matchScore >= 70).length ?? "–"} icon={Target} />
        <StatCard label="Applications" value={stats.applications} icon={ClipboardCheck} tone="teal" />
        {env.useMocks && <StatCard label="Resume views" value={23} hint="Sample figure" icon={Eye} />}
        <StatCard label="Recruiter responses" value={stats.responses} hint={`${stats.responseRate}% response rate`} icon={MessageSquareReply} tone="success" />
        <StatCard label="Interviews" value={stats.interviews} icon={CalendarClock} tone="warning" />
        <StatCard label="Shortlists" value={stats.shortlists} icon={Star} />
        <StatCard label="Offers" value={stats.offers} icon={Award} tone="success" />
        <StatCard label="Hired" value={stats.hired} icon={UserCheck} tone="teal" />
      </StatGrid>

      <Panel title="Application pipeline" description="How many of your applications are at each stage">
        <Async query={applications} loading={<LoadingRows count={5} />}>
          {() => (
            <ol className="space-y-2.5">
              {pipeline.map((stage) => (
                <li key={stage.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
                  <span className="truncate text-muted-foreground">{stage.label}</span>
                  <span className="h-6 overflow-hidden rounded-md bg-muted"><span className={cn("block h-full rounded-md", stage.label === "Rejected" ? "bg-destructive/70" : "bg-brand")} style={{ width: `${(stage.value / max) * 100}%` }} /></span>
                  <span className="text-right font-semibold text-foreground">{stage.value}</span>
                </li>
              ))}
            </ol>
          )}
        </Async>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Weekly career report" description="Applications sent and responses received this week">
          <Async query={weekly} loading={<LoadingRows count={4} />}>{(data) => <BarsChart data={data} label="Applications" secondaryLabel="Responses" />}</Async>
        </Panel>
        <Panel title="Application analytics" description="Share of applications by current status">
          <Async query={applications} loading={<LoadingRows count={4} />}>{() => <DonutChart data={pipeline.filter((p) => p.value > 0)} />}</Async>
        </Panel>
        <Panel title="Hiring progress and career tasks" description={`${done.length} of ${IMPROVEMENT_TASKS.length} improvement tasks done`}>
          <MeterBar value={progress} tone="teal" />
          <ul className="mt-4 space-y-2.5">
            {IMPROVEMENT_TASKS.map((task) => (
              <li key={task} className="flex items-start gap-2.5">
                <Checkbox id={`imp-${task}`} checked={done.includes(task)} onCheckedChange={() => setDone((d) => (d.includes(task) ? d.filter((t) => t !== task) : [...d, task]))} />
                <label htmlFor={`imp-${task}`} className={cn("text-sm", done.includes(task) ? "text-muted-foreground line-through" : "text-foreground")}>{task}</label>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Upcoming interview reminders">
          <Async query={interviews} loading={<LoadingRows count={3} />}>
            {(all) => (
              <ul className="space-y-3">
                {all.filter((i) => i.status !== "Completed").map((i) => (
                  <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border border-border p-3">
                    <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{i.jobTitle} · {i.round}</p><p className="truncate text-xs text-muted-foreground">{i.company} · {i.mode} · {formatDate(i.date)}, {i.time}</p></div>
                    <StatusBadge status={i.status} />
                  </li>
                ))}
              </ul>
            )}
          </Async>
        </Panel>
      </div>
      <Panel title="Activity timeline"><Async query={applications} loading={<LoadingRows count={4} />}>{(all) => <Timeline entries={applicationTimeline(all, 8)} />}</Async></Panel>
    </div>
  );
}
