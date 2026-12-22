import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/audit-log")({
  head: () => pageHead("Admin · Audit Log", "Manage audit log."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="audit-log" />;
}
