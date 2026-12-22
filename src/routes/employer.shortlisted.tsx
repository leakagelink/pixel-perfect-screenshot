import { createFileRoute } from "@tanstack/react-router";
import { CandidateManagementPage } from "@/features/recruitment/candidate-management";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/shortlisted")({
  head: () => pageHead("Shortlisted", "Candidates you shortlisted."),
  component: RoutePage,
});

function RoutePage() {
  return <CandidateManagementPage view="shortlisted" />;
}
