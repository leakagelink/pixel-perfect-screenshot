import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/support")({
  head: () => pageHead("Admin · Support", "Manage support."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="support" />;
}
