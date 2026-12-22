import { createFileRoute } from "@tanstack/react-router";
import { CandidateManagementPage } from "@/features/recruitment/candidate-management";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/candidates")({
  head: () => pageHead("Candidate Database", "Consent-based candidate search."),
  component: RoutePage,
});

function RoutePage() {
  return <CandidateManagementPage view="database" />;
}
