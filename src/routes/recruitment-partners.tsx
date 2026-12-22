import { createFileRoute } from "@tanstack/react-router";
import { PartnersPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/recruitment-partners")({
  head: () => pageHead("Recruitment Partners", "A recruitment CRM for consultancies."),
  component: RoutePage,
});

function RoutePage() {
  return <PartnersPage />;
}
