import { createFileRoute } from "@tanstack/react-router";
import { ApplyForMePage } from "@/features/ai-career/apply-for-me-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/apply-for-me")({
  head: () => pageHead("Apply For Me", "Review and approve suggested applications."),
  component: RoutePage,
});

function RoutePage() {
  return <ApplyForMePage />;
}
