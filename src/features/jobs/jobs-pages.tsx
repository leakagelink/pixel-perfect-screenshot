import { PublicPage } from "@/components/layout/public-layout";
import { PageHeader } from "@/components/common/page";
import { AdSlot } from "@/components/advertising/ad-slot";
import { JobSearch, type JobSearchProps } from "./job-search";

export function PublicJobsPage(props: JobSearchProps) {
  return (
    <PublicPage eyebrow="Find Jobs" title="Search jobs across India" lead="Government and private roles, internships, apprenticeships and remote work — filter by what matters to you.">
      <JobSearch {...props} />
    </PublicPage>
  );
}

export function CandidateJobsPage(props: JobSearchProps) {
  return (
    <>
      <PageHeader title="Find Jobs" description="Search and filter roles that fit your skills, location and salary expectations." />
      <JobSearch {...props} />
      <AdSlot placement="native" slotId="jobs-list-native" className="mt-6" />
    </>
  );
}
