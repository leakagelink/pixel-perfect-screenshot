import { createFileRoute } from "@tanstack/react-router";
import { SalaryPage } from "@/features/career/insight-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/salary")({
  head: () => pageHead("Salary Reality Check", "Compare salaries by role, city and experience."),
  component: RoutePage,
});

function RoutePage() {
  return <SalaryPage />;
}
