import { createFileRoute, redirect } from "@tanstack/react-router";
import { env } from "@/config/env";
import { RolePreviewPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/preview")({
  beforeLoad: () => {
    if (!env.useMocks) throw redirect({ to: "/auth/login" });
  },
  head: () => pageHead("Role Preview", "Choose a role to preview its dashboard."),
  component: RoutePage,
});

function RoutePage() {
  return <RolePreviewPage />;
}
