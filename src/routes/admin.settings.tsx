import { createFileRoute } from "@tanstack/react-router";
import { AdminSettingsPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/settings")({
  head: () => pageHead("Admin · Settings", "Platform settings."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSettingsPage />;
}
