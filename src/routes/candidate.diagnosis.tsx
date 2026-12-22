import { createFileRoute } from "@tanstack/react-router";
import { DiagnosisPage } from "@/features/career/insight-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/diagnosis")({
  head: () => pageHead("Why Am I Not Getting Hired?", "A diagnosis of your job search."),
  component: RoutePage,
});

function RoutePage() {
  return <DiagnosisPage />;
}
