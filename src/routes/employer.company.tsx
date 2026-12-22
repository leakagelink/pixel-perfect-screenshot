import { createFileRoute } from "@tanstack/react-router";
import { CompanyProfilePage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/company")({
  head: () => pageHead("Company Profile", "Your public company page."),
  component: RoutePage,
});

function RoutePage() {
  return <CompanyProfilePage />;
}
