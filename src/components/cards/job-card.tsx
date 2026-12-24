import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  GraduationCap,
  IndianRupee,
  MapPin,
} from "lucide-react";
import { Pill, VerifiedBadge } from "@/components/common/badges";
import { InitialsAvatar } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import type { Job } from "@/types";
import { formatExperience, formatRelative, formatSalaryRange } from "@/utils/format";

export function JobCard({
  job,
  saved,
  onToggleSave,
}: {
  job: Job;
  saved: boolean;
  onToggleSave: (jobId: string) => void;
}) {
  return (
    <article className="surface tap-card flex flex-col gap-3 p-4 sm:gap-4 sm:p-5 hover:shadow-elegant">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
        <InitialsAvatar initials={job.companyInitials} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-foreground">
            <Link to="/jobs/$jobId" params={{ jobId: job.id }} className="hover:text-primary">
              {job.title}
            </Link>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{job.company}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(job.id)}
        >
          {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {job.featured && <Pill tone="brand">Featured</Pill>}
        <VerifiedBadge verified={job.verified} />
        <Pill>{job.type}</Pill>
        <Pill>{job.mode}</Pill>
        {job.sector === "Government" && <Pill tone="info">Government</Pill>}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <MapPin className="size-4 shrink-0" />
          <span className="truncate">{job.city}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <IndianRupee className="size-4 shrink-0" />
          <span className="truncate">{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <Briefcase className="size-4 shrink-0" />
          <span className="truncate">{formatExperience(job.experienceMin, job.experienceMax)}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <GraduationCap className="size-4 shrink-0" />
          <span className="truncate">{job.education}</span>
        </li>
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">
          {formatRelative(job.postedOn)}
          {env.useMocks ? ` · ${job.matchScore}% match (sample)` : ` · ${job.matchScore}% match`}
        </span>
        <Button asChild size="sm" variant="secondary">
          <Link to="/jobs/$jobId" params={{ jobId: job.id }}>
            View job
          </Link>
        </Button>
      </div>
    </article>
  );
}
