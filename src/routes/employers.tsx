import { createFileRoute } from "@tanstack/react-router";
import { EmployersPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employers")({
  head: () => pageHead("For Employers", "Post jobs, manage applicants and hire directly."),
  component: RoutePage,
});

function RoutePage() {
  return <EmployersPage />;
}
