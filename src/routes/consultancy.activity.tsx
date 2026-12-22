import { createFileRoute } from "@tanstack/react-router";
import { ActivityPage } from "@/features/consultancy/consultancy-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/activity")({
  head: () => pageHead("Notes & Activity", "Recruiter notes and activity history."),
  component: RoutePage,
});

function RoutePage() {
  return <ActivityPage />;
}
