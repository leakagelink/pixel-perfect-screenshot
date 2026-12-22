import { createFileRoute } from "@tanstack/react-router";
import { CommandCenterPage } from "@/features/candidate/command-center-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/command-center")({
  head: () => pageHead("Career Command Center", "Pipeline, weekly report and reminders."),
  component: RoutePage,
});

function RoutePage() {
  return <CommandCenterPage />;
}
