import { createFileRoute } from "@tanstack/react-router";
import { TaskSubmissionPage } from "@/features/gig-marketplace/worker-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/tasks/$taskId")({
  head: () => pageHead("Task Submission", "Instructions and submission for your task."),
  component: RoutePage,
});

function RoutePage() {
  const { taskId } = Route.useParams();
  return <TaskSubmissionPage taskId={taskId} />;
}
