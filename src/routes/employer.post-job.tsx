import { createFileRoute } from "@tanstack/react-router";
import { PostJobPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/post-job")({
  head: () => pageHead("Post a Job", "Job posting wizard."),
  component: RoutePage,
});

function RoutePage() {
  return <PostJobPage />;
}
