import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () => pageHead("How It Works", "Five steps from profile to pay cheque."),
  component: RoutePage,
});

function RoutePage() {
  return <HowItWorksPage />;
}
