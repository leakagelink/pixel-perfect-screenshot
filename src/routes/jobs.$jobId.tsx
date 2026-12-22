import { createFileRoute } from "@tanstack/react-router";
import { JobDetailPage } from "@/features/jobs/job-detail";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/jobs/$jobId")({
  head: () => pageHead("Job Details", "Role, salary, requirements and how to apply."),
  component: RoutePage,
});

function RoutePage() {
  const { jobId } = Route.useParams();
  return <JobDetailPage jobId={jobId} />;
}
