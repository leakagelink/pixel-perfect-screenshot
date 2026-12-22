import { createFileRoute } from "@tanstack/react-router";
import { SavedJobsPage } from "@/features/candidate/applications-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/saved")({
  head: () => pageHead("Saved Jobs", "Jobs you bookmarked."),
  component: RoutePage,
});

function RoutePage() {
  return <SavedJobsPage />;
}
