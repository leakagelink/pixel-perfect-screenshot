import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/pricing")({
  head: () => pageHead("Pricing", "Free, Career Plus, Career Pro and Career Premium membership plans."),
  component: RoutePage,
});

function RoutePage() {
  return <PricingPage />;
}
