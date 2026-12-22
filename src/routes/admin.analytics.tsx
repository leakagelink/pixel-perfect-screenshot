import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/analytics")({
  head: () => pageHead("Admin · Analytics", "Platform analytics."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminAnalyticsPage />;
}
