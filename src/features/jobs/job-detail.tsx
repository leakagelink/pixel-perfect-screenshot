import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, CalendarClock, ShieldAlert } from "lucide-react";
import { AdSlot } from "@/components/advertising/ad-slot";
import { Pill, VerifiedBadge, DemoBadge } from "@/components/common/badges";
import { DetailList, InitialsAvatar, Panel } from "@/components/common/page";
import { Async, EmptyState } from "@/components/common/states";
import { PublicLayout } from "@/components/layout/public-layout";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { AD_PLACEMENTS } from "@/constants/ads";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { usePostApplyAd } from "@/hooks/use-ads";
import { useSavedJobs } from "@/hooks/use-saved-jobs";
import { ReportDialog } from "@/features/safety/report-dialog";
import { services } from "@/services";
import { sessionStore } from "@/services/api/session";
import { currentAppPath } from "@/utils/auth-redirect";
import { daysFromToday, formatDate, formatExperience, formatSalaryRange } from "@/utils/format";
import { ApplicationTracker } from "./application-status";

export function JobDetailPage({ jobId }: { jobId: string }) {
  const navigate = useNavigate();
  const requireLogin = () => {
    if (sessionStore.getAccessToken()) return true;
    void navigate({ to: "/auth/login", search: { redirect: currentAppPath() } });
    return false;
  };
  const jobQuery = useQuery(q.job(jobId));
  const applications = useQuery(q.applications());
  const saved = useSavedJobs();
  const afterSuccessfulApply = usePostApplyAd();
  const apply = useAction(
    (input: { jobId: string; coverNote: string }) => services.jobs.apply(input.jobId, input.coverNote),
    {
      invalidate: ["applications"],
      success: "Application recorded",
      onDone: () => void afterSuccessfulApply(),
    },
  );
  const withdraw = useAction(services.jobs.withdraw, { invalidate: ["applications"], success: "Application withdrawn" });
  const [coverNote, setCoverNote] = useState("");
  const application = applications.data?.find((a) => a.jobId === jobId);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link to="/jobs" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to jobs
        </Link>
        <div className="mt-4">
          <Async
            query={jobQuery}
            isEmpty={(job) => job === null}
            empty={
              <EmptyState
                title="Job not found"
                description="This listing may have been removed."
                action={
                  <Button asChild>
                    <Link to="/jobs">Browse jobs</Link>
                  </Button>
                }
              />
            }
          >
            {(job) =>
              job && (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                  <div className="min-w-0 space-y-6">
                    <section className="surface p-6">
                      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
                        <InitialsAvatar
                          initials={job.companyInitials}
                          className="size-14 text-base"
                        />
                        <div className="min-w-0">
                          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                            {job.title}
                          </h1>
                          <Link
                            to="/companies/$companyId"
                            params={{ companyId: job.companyId }}
                            className="text-sm font-medium text-primary hover:underline"
                          >
                            {job.company}
                          </Link>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <VerifiedBadge verified={job.verified} label="Verified employer" />
                            <Pill>{job.type}</Pill>
                            <Pill>{job.mode}</Pill>
                            <Pill tone="info">Private</Pill>
                            {env.useMocks && <DemoBadge label="Sample listing" />}
                          </div>
                        </div>
                      </div>
                      <div className="mt-6">
                        <DetailList
                          items={[
                            ["Location", job.city],
                            ["Salary", formatSalaryRange(job.salaryMin, job.salaryMax)],
                            ["Experience", formatExperience(job.experienceMin, job.experienceMax)],
                            ["Education", job.education],
                            ["Openings", job.openings],
                            [
                              "Application deadline",
                              <span key="d" className="inline-flex items-center gap-1.5">
                                <CalendarClock className="size-4 text-muted-foreground" />
                                {formatDate(job.deadline)} ({daysFromToday(job.deadline)} days left)
                              </span>,
                            ],
                          ]}
                        />
                      </div>
                    </section>
                    <Panel title="Job description">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {job.description}
                      </p>
                    </Panel>
                    <Panel title="Responsibilities">
                      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                        {job.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </Panel>
                    <Panel title="Skills">
                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill) => (
                          <Pill key={skill} tone="info">
                            {skill}
                          </Pill>
                        ))}
                      </div>
                    </Panel>
                    <AdSlot placement="native" slotId={AD_PLACEMENTS.jobDetailNative} />
                    <Panel
                      title="About the company"
                      action={
                        <Button asChild variant="outline" size="sm">
                          <Link to="/companies/$companyId" params={{ companyId: job.companyId }}>
                            View trust profile
                          </Link>
                        </Button>
                      }
                    >
                      <p className="text-sm text-muted-foreground">
                        {job.company} · {job.industry}. See the company page for verification
                        details and trust indicators.
                      </p>
                    </Panel>
                  </div>
                  <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
                    <section className="surface space-y-4 p-5">
                      {application ? (
                        <>
                          <h2 className="text-sm font-semibold text-foreground">
                            Your application
                          </h2>
                          <ApplicationTracker status={application.status} />
                          <p className="text-xs text-muted-foreground">
                            Applied on {formatDate(application.appliedOn)}
                          </p>
                          {application.status !== "Withdrawn" && application.status !== "Hired" && application.status !== "Rejected" && (
                            <Button variant="outline" className="w-full" disabled={withdraw.isPending} onClick={() => withdraw.mutate(application.id)}>
                              Withdraw application
                            </Button>
                          )}
                        </>
                      ) : (
                        <>
                          <label className="block text-sm text-foreground" htmlFor="cover-note">Note to the employer (optional)</label>
                          <textarea id="cover-note" rows={3} className="w-full rounded-xl border border-border bg-card p-3 text-sm" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} />
                          <ConfirmDialog
                            trigger={
                              <Button
                                size="lg"
                                className="w-full"
                                disabled={apply.isPending}
                                onClick={(event) => {
                                  if (!requireLogin()) event.preventDefault();
                                }}
                              >
                                Apply now
                              </Button>
                            }
                            title={`Apply to ${job.title}?`}
                            description="Your profile and resume will be shared with this employer."
                            confirmLabel="Submit application"
                            onConfirm={() => {
                              if (!requireLogin()) return;
                              apply.mutate({ jobId: job.id, coverNote });
                            }}
                          />
                        </>
                      )}
                      <Button
                        variant="outline"
                        className="w-full"
                        aria-pressed={saved.isSaved(job.id)}
                        onClick={() => {
                          if (!requireLogin()) return;
                          saved.toggle(job.id);
                        }}
                      >
                        {saved.isSaved(job.id) ? (
                          <>
                            <BookmarkCheck />
                            Saved
                          </>
                        ) : (
                          <>
                            <Bookmark />
                            Save job
                          </>
                        )}
                      </Button>
                      <ReportDialog
                        subject={`${job.title} at ${job.company}`}
                        triggerLabel="Report this job"
                      />
                    </section>
                    <section className="flex gap-3 rounded-xl bg-warning/10 p-4 text-sm text-warning">
                      <ShieldAlert className="mt-0.5 size-5 shrink-0" />
                      <p>
                        Never pay anyone for a job, interview or offer letter. Report any request
                        for money.
                      </p>
                    </section>
                  </aside>
                </div>
              )
            }
          </Async>
        </div>
      </div>
    </PublicLayout>
  );
}
