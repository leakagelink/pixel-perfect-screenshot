import { createFileRoute } from "@tanstack/react-router";
import { PublisherTasksPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/tasks")({
  head: () => pageHead("My Tasks", "Manage published tasks."),
  component: RoutePage,
});

function RoutePage() {
  return <PublisherTasksPage />;
}
