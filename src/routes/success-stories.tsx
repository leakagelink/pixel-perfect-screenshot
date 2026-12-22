import { createFileRoute } from "@tanstack/react-router";
import { SuccessStoriesPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/success-stories")({
  head: () => pageHead("Success Stories", "Illustrative candidate journeys."),
  component: RoutePage,
});

function RoutePage() {
  return <SuccessStoriesPage />;
}
