import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/settings/settings-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/settings")({
  head: () => pageHead("Settings", "Profile, preferences, privacy and account."),
  component: RoutePage,
});

function RoutePage() {
  return <SettingsPage role="candidate" />;
}
