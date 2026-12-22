import { createFileRoute } from "@tanstack/react-router";
import { PublicGigsPage } from "@/features/gigs/gig-pages";
import { gigSearchSchema } from "@/utils/search-schemas";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/gigs/")({
  validateSearch: gigSearchSchema,
  head: () => pageHead("Find Gigs", "Microtasks, local gigs, digital projects and student opportunities."),
  component: RoutePage,
});

function RoutePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <PublicGigsPage
      search={search}
      onSearchChange={(patch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true })}
    />
  );
}
