import { createFileRoute } from "@tanstack/react-router";
import { ManageJobsPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/jobs")({
  head: () => pageHead("Manage Jobs", "Your job postings."),
  component: RoutePage,
});

function RoutePage() {
  return <ManageJobsPage />;
}
