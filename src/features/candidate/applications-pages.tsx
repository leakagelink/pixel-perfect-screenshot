import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { useState } from "react";
import { JobCard } from "@/components/cards/job-card";
import { StatusBadge } from "@/components/common/badges";
import { PageHeader } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApplicationTracker } from "@/features/jobs/application-status";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { useSavedJobs } from "@/hooks/use-saved-jobs";
import { services } from "@/services";
import type { Application, ApplicationStatus } from "@/types";
import { formatDate } from "@/utils/format";

const GROUPS: Record<string, ApplicationStatus[] | null> = {
  All: null,
  "In progress": ["Applied", "Received", "Resume Viewed", "Shortlisted"],
  Interviews: ["Interview", "Selected"],
  Offers: ["Offer", "Hired"],
  Rejected: ["Rejected"],
};

function ApplicationRow({ application }: { application: Application }) {
  const [open, setOpen] = useState(false);
  const withdraw = useAction(services.jobs.withdraw, { invalidate: ["applications"], success: "Application withdrawn" });
  return (
    <li className="surface p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <Link to="/jobs/$jobId" params={{ jobId: application.jobId }} className="block truncate font-semibold text-foreground hover:text-primary">{application.jobTitle}</Link>
          <p className="truncate text-sm text-muted-foreground">{application.company} · {application.city}</p>
          <p className="mt-1 text-xs text-muted-foreground">Applied {formatDate(application.appliedOn)} · Updated {formatDate(application.updatedOn)}</p>
        </div>
        <div className="flex flex-col items-end gap-2"><StatusBadge status={application.status} /><Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "Hide progress" : "Track"}</Button>{application.status !== "Withdrawn" && application.status !== "Hired" && application.status !== "Rejected" && <Button variant="outline" size="sm" disabled={withdraw.isPending} onClick={() => withdraw.mutate(application.id)}>Withdraw</Button>}</div>
      </div>
      {open && <div className="mt-4 border-t border-border pt-4"><ApplicationTracker status={application.status} /></div>}
    </li>
  );
}

export function ApplicationsPage() {
  const applications = useQuery(q.applications());
  const [group, setGroup] = useState("All");
  return (
    <>
      <PageHeader title="My Applications" description="Every application and where it stands with the employer." />
      <Tabs value={group} onValueChange={setGroup} className="mb-4">
        <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">{Object.keys(GROUPS).map((g) => <TabsTrigger key={g} value={g}>{g}</TabsTrigger>)}</TabsList>
      </Tabs>
      <Async query={applications} loading={<LoadingRows />}>
        {(all) => {
          const statuses = GROUPS[group];
          const visible = statuses ? all.filter((a) => statuses.includes(a.status)) : all;
          return visible.length === 0
            ? <EmptyState title="No applications in this group" description="Applications you send will appear here." action={<Button asChild><Link to="/candidate/jobs">Find jobs</Link></Button>} />
            : <ul className="space-y-3">{visible.map((a) => <ApplicationRow key={a.id} application={a} />)}</ul>;
        }}
      </Async>
    </>
  );
}

export function SavedJobsPage() {
  const jobs = useQuery(q.jobs());
  const saved = useSavedJobs();
  return (
    <>
      <PageHeader title="Saved Jobs" description="Jobs you bookmarked to apply to later." />
      <Async query={jobs}>
        {(all) => {
          const list = all.filter((job) => saved.isSaved(job.id));
          return list.length === 0
            ? <EmptyState icon={Bookmark} title="No saved jobs yet" description="Tap the bookmark on any job to keep it here." action={<Button asChild><Link to="/candidate/jobs">Find jobs</Link></Button>} />
            : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((job) => <JobCard key={job.id} job={job} saved onToggleSave={saved.toggle} />)}</div>;
        }}
      </Async>
    </>
  );
}
