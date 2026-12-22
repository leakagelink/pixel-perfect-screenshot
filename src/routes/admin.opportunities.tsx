import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/opportunities")({
  head: () => pageHead("Admin · Opportunities", "Manage opportunities."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="opportunities" />;
}
