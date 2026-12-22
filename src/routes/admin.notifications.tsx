import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/notifications")({
  head: () => pageHead("Admin · Notifications", "Manage notifications."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="notifications" />;
}
