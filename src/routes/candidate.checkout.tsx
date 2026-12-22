import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CheckoutPage } from "@/features/subscriptions/membership-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/checkout")({
  validateSearch: z.object({ plan: z.string().optional() }),
  head: () => pageHead("Checkout", "Review your membership plan before paying."),
  component: RoutePage,
});

function RoutePage() {
  const { plan } = Route.useSearch();
  return <CheckoutPage plan={plan} />;
}
