import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/payouts")({
  head: () => pageHead("Admin · Payouts", "Manage payouts."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="payouts" />;
}
