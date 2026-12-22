import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/consultancies")({
  head: () => pageHead("Admin · Consultancies", "Manage consultancies."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="consultancies" />;
}
