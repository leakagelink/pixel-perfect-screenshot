import { createFileRoute } from "@tanstack/react-router";
import { AdminAiPage } from "@/features/admin/admin-config-pages";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { env } from "@/config/env";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/ai")({
  head: () => pageHead("Admin · AI Usage", "Career agent usage records."),
  component: RoutePage,
});

function RoutePage() {
  return env.useMocks ? <AdminAiPage /> : <AdminSectionPage section="ai" />;
}
