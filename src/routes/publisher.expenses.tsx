import { createFileRoute } from "@tanstack/react-router";
import { ExpensesPage } from "@/features/publisher/publisher-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/publisher/expenses")({
  head: () => pageHead("Expenses", "Track spending on tasks."),
  component: RoutePage,
});

function RoutePage() {
  return <ExpensesPage />;
}
