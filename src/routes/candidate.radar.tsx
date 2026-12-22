import { createFileRoute } from "@tanstack/react-router";
import { RadarPage } from "@/features/career/radar-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/radar")({
  head: () => pageHead("Nearby Job Radar", "Jobs and gigs around you."),
  component: RoutePage,
});

function RoutePage() {
  return <RadarPage />;
}
