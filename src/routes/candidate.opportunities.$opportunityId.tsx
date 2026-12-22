import { createFileRoute } from "@tanstack/react-router";
import { OpportunityDetailPage } from "@/features/opportunity-exchange/opportunity-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/opportunities/$opportunityId")({
  head: () => pageHead("Opportunity Details", "Opportunity details and your interest status."),
  component: RoutePage,
});

function RoutePage() {
  const { opportunityId } = Route.useParams();
  return <OpportunityDetailPage opportunityId={opportunityId} />;
}
