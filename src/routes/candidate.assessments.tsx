import { createFileRoute } from "@tanstack/react-router";
import { AssessmentsPage } from "@/features/career/assessments-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/assessments")({
  head: () => pageHead("Skill Assessments", "Test your skills and see where to improve."),
  component: RoutePage,
});

function RoutePage() {
  return <AssessmentsPage />;
}
