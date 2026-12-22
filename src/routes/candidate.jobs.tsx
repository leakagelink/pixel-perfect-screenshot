import { createFileRoute } from "@tanstack/react-router";
import { CandidateJobsPage } from "@/features/jobs/jobs-pages";
import { jobSearchSchema } from "@/utils/search-schemas";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/jobs")({
  validateSearch: jobSearchSchema,
  head: () => pageHead("Find Jobs", "Search and filter jobs."),
  component: RoutePage,
});

function RoutePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <CandidateJobsPage
      search={search}
      onSearchChange={(patch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true })}
    />
  );
}
