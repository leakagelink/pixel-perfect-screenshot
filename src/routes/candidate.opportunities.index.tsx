import { createFileRoute } from "@tanstack/react-router";
import { OpportunitiesPage } from "@/features/opportunity-exchange/opportunity-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/opportunities/")({
  head: () => pageHead("Opportunity Exchange", "Referrals and local vacancies shared by members."),
  component: RoutePage,
});

function RoutePage() {
  return <OpportunitiesPage />;
}
