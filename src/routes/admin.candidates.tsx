import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/candidates")({
  head: () => pageHead("Admin · Candidates", "Manage candidates."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="candidates" />;
}
