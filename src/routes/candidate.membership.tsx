import { createFileRoute } from "@tanstack/react-router";
import { MembershipPage } from "@/features/subscriptions/membership-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/membership")({
  head: () => pageHead("Free access", "NearKaam is free. Membership plans are not on sale."),
  component: RoutePage,
});

function RoutePage() {
  return <MembershipPage />;
}
