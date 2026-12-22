import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/task-submissions")({
  head: () => pageHead("Admin · Task Submissions", "Manage task submissions."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="task-submissions" />;
}
