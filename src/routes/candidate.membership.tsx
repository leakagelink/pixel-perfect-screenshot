import { createFileRoute } from "@tanstack/react-router";
import { MembershipPage } from "@/features/subscriptions/membership-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/membership")({
  head: () => pageHead("Membership", "Your plan, renewal and payment history."),
  component: RoutePage,
});

function RoutePage() {
  return <MembershipPage />;
}
