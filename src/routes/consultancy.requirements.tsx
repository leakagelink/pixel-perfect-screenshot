import { createFileRoute } from "@tanstack/react-router";
import { RequirementsPage } from "@/features/consultancy/consultancy-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/requirements")({
  head: () => pageHead("Requirements", "Client recruitment requirements."),
  component: RoutePage,
});

function RoutePage() {
  return <RequirementsPage />;
}
