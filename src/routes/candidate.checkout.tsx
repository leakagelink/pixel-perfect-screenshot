import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/checkout")({
  beforeLoad: () => {
    throw redirect({ to: "/candidate/membership" });
  },
  head: () => pageHead("Free access", "NearKaam is free. Membership checkout is not available."),
  component: () => null,
});
