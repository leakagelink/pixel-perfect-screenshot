import { createFileRoute } from "@tanstack/react-router";
import { PipelinePage } from "@/features/recruitment/pipeline-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/pipeline")({
  head: () => pageHead("Recruitment Pipeline", "Move candidates between hiring stages."),
  component: RoutePage,
});

function RoutePage() {
  return <PipelinePage />;
}
