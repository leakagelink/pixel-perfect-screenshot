import { createFileRoute } from "@tanstack/react-router";
import { EmployerOverviewPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/")({
  head: () => pageHead("Employer Overview", "Open roles, applicants and hiring progress."),
  component: RoutePage,
});

function RoutePage() {
  return <EmployerOverviewPage />;
}
