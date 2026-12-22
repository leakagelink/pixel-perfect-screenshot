import { createFileRoute } from "@tanstack/react-router";
import { SubmissionsPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/disputes")({
  head: () => pageHead("Disputes", "Manage disputed submissions."),
  component: RoutePage,
});

function RoutePage() {
  return <SubmissionsPage disputesOnly />;
}
