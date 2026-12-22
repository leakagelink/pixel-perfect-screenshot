import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/applications")({
  head: () => pageHead("Admin · Applications", "Manage applications."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="applications" />;
}
