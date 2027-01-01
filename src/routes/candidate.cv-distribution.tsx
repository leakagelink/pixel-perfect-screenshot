import { createFileRoute } from "@tanstack/react-router";
import { CvDistributionPage } from "@/features/resume/resume-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/cv-distribution")({
  head: () => pageHead("CV Sharing", "Choose who can open your CV."),
  component: RoutePage,
});

function RoutePage() {
  return <CvDistributionPage />;
}
