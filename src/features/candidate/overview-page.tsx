import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  MessageSquareReply,
  Target,
  Zap,
} from "lucide-react";
import { JobCard } from "@/components/cards/job-card";
import { StatusBadge } from "@/components/common/badges";
import { IndependenceNotice } from "@/components/common/independence-notice";
import { Panel, StatCard, StatGrid } from "@/components/common/page";
import { ProgressRing } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingCards, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { RewardedAdCard } from "@/components/advertising/ad-slot";
import { Button } from "@/components/ui/button";
import { q } from "@/hooks/queries";
import { useSavedJobs } from "@/hooks/use-saved-jobs";
import { formatDate, formatINR } from "@/utils/format";
import { applicationTimeline, careerStats } from "@/utils/pipeline";

function passportCompletion(passport: {
  name: string;
  headline: string;
  city: string;
  about: string;
  skills: string[];
  education: unknown[];
  experience: unknown[];
} | undefined): number {
  if (!passport) return 0;
  const checks = [
    passport.name.trim() !== "",
    passport.headline.trim() !== "",
    passport.city.trim() !== "",
    passport.about.trim() !== "",
    passport.skills.length > 0,
    passport.education.length > 0,
    passport.experience.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function CandidateOverviewPage() {
  const passport = useQuery(q.passport());
  const jobs = useQuery(q.jobs());
  const gigs = useQuery(q.gigs());
  const applications = useQuery(q.applications());
  const interviews = useQuery(q.interviews());
  const tasks = useQuery(q.myTasks());
  const assessments = useQuery(q.assessments());
  const saved = useSavedJobs();

  const stats = careerStats(applications.data ?? []);
  const scores = (assessments.data ?? []).flatMap((a) => (a.score === null ? [] : [a.score]));
  const averageScore = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
    : 0;
  const firstName = passport.data?.name.split(" ")[0] ?? "there";
  const completion = passportCompletion(passport.data);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-navy p-5 text-navy-foreground sm:p-8">
        <div className="absolute inset-0 bg-hero opacity-60" aria-hidden="true" />
        <div className="relative grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <p className="text-sm text-navy-foreground/70">Namaste, {firstName}</p>
            <h1 className="mt-1 text-[1.45rem] font-bold sm:text-3xl">
              Here's where your job search stands today
            </h1>
            <p className="mt-2 max-w-xl text-sm text-navy-foreground/75">
              Finish your profile to improve matching, then check the roles and gigs picked for you.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
              <Button asChild variant="secondary">
                <Link to="/candidate/jobs">Find jobs</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/candidate/agent">Ask the AI Job Agent</Link>
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-card p-4 text-foreground">
            <ProgressRing value={completion} size={84} label="Profile completion" />
            <div>
              <p className="text-sm font-semibold">Profile completion</p>
              <p className="text-xs text-muted-foreground">Add a resume to reach 100%</p>
              <Link
                to="/candidate/settings"
                className="mt-1 inline-block text-xs font-medium text-primary hover:underline"
              >
                Complete profile
              </Link>
            </div>
          </div>
        </div>
      </section>

      <IndependenceNotice />

      <StatGrid className="lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Matching jobs"
          value={jobs.data?.filter((j) => j.matchScore >= 80).length ?? "–"}
          icon={Target}
        />
        <StatCard
          label="Applications submitted"
          value={stats.applications}
          icon={ClipboardCheck}
          tone="teal"
        />
        <StatCard
          label="Recruiter responses"
          value={stats.responses}
          icon={MessageSquareReply}
          tone="success"
        />
        <StatCard
          label="Interview invitations"
          value={stats.interviews}
          icon={CalendarClock}
          tone="warning"
        />
        <StatCard
          label="Skill assessment score"
          value={`${averageScore}%`}
          hint="Average"
          icon={GraduationCap}
          tone="teal"
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <Panel
            title="Recommended jobs"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/candidate/jobs">
                  View all
                  <ArrowRight />
                </Link>
              </Button>
            }
          >
            <Async
              query={jobs}
              loading={<LoadingCards count={2} className="grid gap-4 md:grid-cols-2" />}
            >
              {(all) => (
                <div className="grid gap-4 md:grid-cols-2">
                  {[...all]
                    .sort((a, b) => b.matchScore - a.matchScore)
                    .slice(0, 4)
                    .map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        saved={saved.isSaved(job.id)}
                        onToggleSave={saved.toggle}
                      />
                    ))}
                </div>
              )}
            </Async>
          </Panel>
          <Panel
            title="Recommended gigs"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/candidate/gigs">
                  Gigs & Tasks
                  <ArrowRight />
                </Link>
              </Button>
            }
          >
            <Async query={gigs} loading={<LoadingRows count={3} />}>
              {(all) => (
                <ul className="divide-y divide-border">
                  {all
                    .filter((g) => g.popular)
                    .slice(0, 4)
                    .map((gig) => (
                      <li
                        key={gig.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <Link
                            to="/gigs/$gigId"
                            params={{ gigId: gig.id }}
                            className="block truncate text-sm font-medium text-foreground hover:text-primary"
                          >
                            {gig.title}
                          </Link>
                          <p className="truncate text-xs text-muted-foreground">
                            {gig.category} · {gig.city} · {gig.duration}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-foreground">
                          {formatINR(gig.pay)}{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            {gig.payUnit}
                          </span>
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </Async>
          </Panel>
          <RewardedAdCard />
        </div>

        <div className="min-w-0 space-y-6">
          <Panel title="Upcoming interviews">
            <Async
              query={interviews}
              loading={<LoadingRows count={2} />}
              isEmpty={(all) => all.every((i) => i.status === "Completed")}
              empty={<EmptyState icon={CalendarClock} title="No interviews scheduled" />}
            >
              {(all) => (
                <ul className="space-y-3">
                  {all
                    .filter((i) => i.status !== "Completed")
                    .slice(0, 3)
                    .map((interview) => (
                      <li key={interview.id} className="rounded-xl border border-border p-3">
                        <p className="text-sm font-medium text-foreground">{interview.jobTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {interview.company} · {interview.round}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-xs text-foreground">
                            {formatDate(interview.date)}, {interview.time}
                          </span>
                          <StatusBadge status={interview.status} />
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </Async>
          </Panel>
          <Panel title="Pending tasks" action={<Zap className="size-4 text-teal-ink" />}>
            <Async
              query={tasks}
              loading={<LoadingRows count={2} />}
              isEmpty={(all) => all.every((t) => t.status !== "Active")}
              empty={<EmptyState title="No pending tasks" />}
            >
              {(all) => (
                <ul className="space-y-2">
                  {all
                    .filter((t) => t.status === "Active")
                    .slice(0, 4)
                    .map((task) => (
                      <li key={task.id}>
                        <Link
                          to="/candidate/tasks/$taskId"
                          params={{ taskId: task.id }}
                          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border border-border p-3 hover:border-primary"
                        >
                          <span className="truncate text-sm font-medium text-foreground">
                            {task.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Due {formatDate(task.deadline)}
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              )}
            </Async>
          </Panel>
          <Panel title="Recent activities">
            <Async query={applications} loading={<LoadingRows count={4} />}>
              {(all) => <Timeline entries={applicationTimeline(all, 5)} />}
            </Async>
          </Panel>
        </div>
      </div>
    </div>
  );
}
