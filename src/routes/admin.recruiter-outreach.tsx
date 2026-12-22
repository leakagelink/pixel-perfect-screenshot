import { createFileRoute } from "@tanstack/react-router";
import { AdminSectionPage } from "@/features/admin/admin-core-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/admin/recruiter-outreach")({
  head: () => pageHead("Admin · Recruiter Outreach", "Manage recruiter outreach."),
  component: RoutePage,
});

function RoutePage() {
  return <AdminSectionPage section="recruiter-outreach" />;
}
