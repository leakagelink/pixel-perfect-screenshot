import { createFileRoute } from "@tanstack/react-router";
import { SafetyPage } from "@/features/safety/safety-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/safety")({
  head: () => pageHead("Job Application Protection", "Report fake jobs and read safety guidance."),
  component: RoutePage,
});

function RoutePage() {
  return <SafetyPage />;
}
