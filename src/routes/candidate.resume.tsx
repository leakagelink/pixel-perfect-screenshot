import { createFileRoute } from "@tanstack/react-router";
import { ResumePage } from "@/features/resume/resume-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/resume")({
  head: () => pageHead("Resume", "Edit and improve your resume."),
  component: RoutePage,
});

function RoutePage() {
  return <ResumePage />;
}
