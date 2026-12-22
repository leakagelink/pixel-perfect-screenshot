import { createFileRoute } from "@tanstack/react-router";
import { GigWorkerPage } from "@/features/gig-marketplace/worker-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/gigs")({
  head: () => pageHead("Gigs & Tasks", "Your tasks, approvals and earnings."),
  component: RoutePage,
});

function RoutePage() {
  return <GigWorkerPage />;
}
