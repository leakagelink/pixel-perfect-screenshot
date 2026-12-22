import { createFileRoute } from "@tanstack/react-router";
import { CreateTaskPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/create")({
  head: () => pageHead("Create a Task or Gig", "Publish a new task or gig."),
  component: RoutePage,
});

function RoutePage() {
  return <CreateTaskPage />;
}
