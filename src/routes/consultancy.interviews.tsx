import { createFileRoute } from "@tanstack/react-router";
import { InterviewsPage } from "@/features/recruitment/pipeline-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/interviews")({
  head: () => pageHead("Interviews", "Interview schedule."),
  component: RoutePage,
});

function RoutePage() {
  return <InterviewsPage />;
}
