import { createFileRoute } from "@tanstack/react-router";
import { PublicJobsPage } from "@/features/jobs/jobs-pages";
import { jobSearchSchema } from "@/utils/search-schemas";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/jobs/")({
  validateSearch: jobSearchSchema,
  head: () => pageHead("Find Jobs", "Search government and private jobs, internships and remote work across India."),
  component: RoutePage,
});

function RoutePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <PublicJobsPage
      search={search}
      onSearchChange={(patch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true })}
    />
  );
}
