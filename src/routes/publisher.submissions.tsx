import { createFileRoute } from "@tanstack/react-router";
import { SubmissionsPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/submissions")({
  head: () => pageHead("Review Submissions", "Approve or reject submitted work."),
  component: RoutePage,
});

function RoutePage() {
  return <SubmissionsPage />;
}
