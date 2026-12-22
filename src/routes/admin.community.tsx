import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/community")({
  head: () => pageHead("Admin · Community", "Manage community."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="community" />;
}
