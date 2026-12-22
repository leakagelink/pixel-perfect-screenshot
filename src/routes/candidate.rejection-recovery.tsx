import { createFileRoute } from "@tanstack/react-router";
import { RejectionRecoveryPage } from "@/features/career/insight-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/rejection-recovery")({
  head: () => pageHead("Rejection Recovery", "Turn rejections into next steps."),
  component: RoutePage,
});

function RoutePage() {
  return <RejectionRecoveryPage />;
}
