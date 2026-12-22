import { createFileRoute } from "@tanstack/react-router";
import { CvDistributionPage } from "@/features/resume/resume-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/cv-distribution")({
  head: () => pageHead("CV Distribution", "Where your CV was shared and responses."),
  component: RoutePage,
});

function RoutePage() {
  return <CvDistributionPage />;
}
