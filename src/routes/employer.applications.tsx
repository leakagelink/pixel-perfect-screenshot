import { createFileRoute } from "@tanstack/react-router";
import { CandidateManagementPage } from "@/features/recruitment/candidate-management";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/applications")({
  head: () => pageHead("Applications", "People who applied to your roles."),
  component: RoutePage,
});

function RoutePage() {
  return <CandidateManagementPage view="applications" />;
}
