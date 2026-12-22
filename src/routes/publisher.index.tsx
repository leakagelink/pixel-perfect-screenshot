import { createFileRoute } from "@tanstack/react-router";
import { PublisherOverviewPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/")({
  head: () => pageHead("Task Publisher Overview", "Tasks, workers and budget."),
  component: RoutePage,
});

function RoutePage() {
  return <PublisherOverviewPage />;
}
