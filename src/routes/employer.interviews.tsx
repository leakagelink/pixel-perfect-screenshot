import { createFileRoute } from "@tanstack/react-router";
import { InterviewsPage } from "@/features/recruitment/pipeline-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/interviews")({
  head: () => pageHead("Interviews", "Interview invitations and schedule."),
  component: RoutePage,
});

function RoutePage() {
  return <InterviewsPage />;
}
