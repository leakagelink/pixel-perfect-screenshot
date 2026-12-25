import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/pricing")({
  head: () => pageHead("Free", "NearKaam is free to use. Membership plans are not on sale."),
  component: RoutePage,
});

function RoutePage() {
  return <PricingPage />;
}
