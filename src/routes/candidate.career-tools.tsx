import { createFileRoute } from "@tanstack/react-router";
import { CareerToolsHubPage } from "@/features/career/tools-hub-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/career-tools")({
  head: () => pageHead("Career Tools", "All career tools in one place."),
  component: RoutePage,
});

function RoutePage() {
  return <CareerToolsHubPage />;
}
