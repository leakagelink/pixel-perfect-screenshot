import { createFileRoute } from "@tanstack/react-router";
import { CareerToolsPublicPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/career-tools")({
  head: () => pageHead("Career Tools", "Assessments, interview practice, diagnosis and more."),
  component: RoutePage,
});

function RoutePage() {
  return <CareerToolsPublicPage />;
}
