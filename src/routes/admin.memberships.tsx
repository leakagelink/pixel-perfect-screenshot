import { createFileRoute } from "@tanstack/react-router";
import { AdminMembershipsPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/memberships")({
  head: () => pageHead("Admin · Memberships", "Plan and pricing editor."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminMembershipsPage />;
}
