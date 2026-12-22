import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/faq")({
  head: () => pageHead("FAQ", "Answers to common questions about jobs, gigs, safety and plans."),
  component: RoutePage,
});

function RoutePage() {
  return <FaqPage />;
}
