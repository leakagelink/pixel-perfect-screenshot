import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalLayout } from "@/components/layout/portal-layout";

// Layout for every /candidate page: Job Seeker navigation around the page content.
export const Route = createFileRoute("/candidate")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: PortalRoute,
});

function PortalRoute() {
  return (
    <PortalLayout portal="candidate">
      <Outlet />
    </PortalLayout>
  );
}
