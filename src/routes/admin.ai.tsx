import { createFileRoute } from "@tanstack/react-router";
import { AdminAiPage } from "@/features/admin/admin-config-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/ai")({
  head: () => pageHead("Admin · AI Management", "AI provider, limits and usage."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminAiPage />;
}
