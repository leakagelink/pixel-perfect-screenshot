import { createFileRoute } from "@tanstack/react-router";
import { AdminAdsPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/ads")({
  head: () => pageHead("Admin · Ad Management", "Ad placement configuration."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminAdsPage />;
}
