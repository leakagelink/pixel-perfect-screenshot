import { createFileRoute } from "@tanstack/react-router";
import { CandidateOverviewPage } from "@/features/candidate/overview-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/")({
  head: () => pageHead("Overview", "Your job search at a glance."),
  component: RoutePage,
});

function RoutePage() {
  return <CandidateOverviewPage />;
}
