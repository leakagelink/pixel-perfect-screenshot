import { createFileRoute } from "@tanstack/react-router";
import { RadarPage } from "@/features/career/radar-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/radar")({
  head: () => pageHead("Jobs in My City", "Jobs and gigs in the city you choose."),
  component: RoutePage,
});

function RoutePage() {
  return <RadarPage />;
}
