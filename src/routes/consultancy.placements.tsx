import { createFileRoute } from "@tanstack/react-router";
import { PlacementsPage } from "@/features/consultancy/consultancy-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/placements")({
  head: () => pageHead("Placements", "Placement tracking."),
  component: RoutePage,
});

function RoutePage() {
  return <PlacementsPage />;
}
