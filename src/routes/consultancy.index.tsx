import { createFileRoute } from "@tanstack/react-router";
import { ConsultancyOverviewPage } from "@/features/consultancy/consultancy-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/")({
  head: () => pageHead("Consultancy Overview", "Requirements, candidates and placements."),
  component: RoutePage,
});

function RoutePage() {
  return <ConsultancyOverviewPage />;
}
