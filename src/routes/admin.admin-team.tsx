import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/admin-team")({
  head: () => pageHead("Admin · Admin Team", "Manage admin team."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="admin-team" />;
}
