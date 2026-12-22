import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/wallet")({
  head: () => pageHead("Admin · Wallet", "Manage wallet."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="wallet" />;
}
