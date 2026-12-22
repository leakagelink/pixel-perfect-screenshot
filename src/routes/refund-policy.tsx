import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/refund-policy")({
  head: () => pageHead("Refund Policy", "How membership refunds work."),
  component: RoutePage,
});

function RoutePage() {
  return <LegalPage kind="refund" />;
}
