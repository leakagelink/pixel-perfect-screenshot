import { createFileRoute } from "@tanstack/react-router";
import { AdminOverviewPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Admin Overview", "Platform health at a glance."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminOverviewPage />;
}
