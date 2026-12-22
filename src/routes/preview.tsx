import { createFileRoute } from "@tanstack/react-router";
import { RolePreviewPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/preview")({
  head: () => pageHead("Role Preview", "Choose a role to preview its dashboard."),
  component: RoutePage,
});

function RoutePage() {
  return <RolePreviewPage />;
}
