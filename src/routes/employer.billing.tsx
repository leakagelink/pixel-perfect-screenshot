import { createFileRoute } from "@tanstack/react-router";
import { BillingPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/billing")({
  head: () => pageHead("Billing", "Credits, budget and invoices."),
  component: RoutePage,
});

function RoutePage() {
  return <BillingPage />;
}
