import { createFileRoute } from "@tanstack/react-router";
import { EmployerAnalyticsPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/analytics")({
  head: () => pageHead("Analytics", "Hiring performance."),
  component: RoutePage,
});

function RoutePage() {
  return <EmployerAnalyticsPage />;
}
