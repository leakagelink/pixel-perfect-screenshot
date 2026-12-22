import { createFileRoute } from "@tanstack/react-router";
import { CompanyPage } from "@/features/jobs/company-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/companies/$companyId")({
  head: () => pageHead("Company Profile", "Company details, trust indicators and open roles."),
  component: RoutePage,
});

function RoutePage() {
  const { companyId } = Route.useParams();
  return <CompanyPage companyId={companyId} />;
}
