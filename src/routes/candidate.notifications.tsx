import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/features/notifications/notifications-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/notifications")({
  head: () => pageHead("Notifications", "Alerts about jobs, applications, tasks and payments."),
  component: RoutePage,
});

function RoutePage() {
  return <NotificationsPage />;
}
