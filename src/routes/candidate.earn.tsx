import { createFileRoute } from "@tanstack/react-router";
import { EarnPage } from "@/features/gig-marketplace/worker-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/earn")({
  head: () => pageHead("Earn While Searching", "Microtasks, part-time and weekend work."),
  component: RoutePage,
});

function RoutePage() {
  return <EarnPage />;
}
