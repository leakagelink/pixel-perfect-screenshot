import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/settings/settings-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/settings")({
  head: () => pageHead("Settings", "Account settings."),
  component: RoutePage,
});

function RoutePage() {
  return <SettingsPage role="employer" />;
}
