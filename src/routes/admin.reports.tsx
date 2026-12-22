import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/reports")({
  head: () => pageHead("Admin · Reports", "Manage reports."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="reports" />;
}
