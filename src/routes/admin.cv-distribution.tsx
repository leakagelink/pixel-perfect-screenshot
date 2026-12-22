import { createFileRoute } from "@tanstack/react-router";
import { AdminCvDistributionPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/cv-distribution")({
  head: () => pageHead("Admin · CV Distribution", "Distribution campaigns and responses."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminCvDistributionPage />;
}
