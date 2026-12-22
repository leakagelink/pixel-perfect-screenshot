import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalLayout } from "@/components/layout/portal-layout";

// Layout for every /employer page: Employer navigation around the page content.
export const Route = createFileRoute("/employer")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: PortalRoute,
});

function PortalRoute() {
  return (
    <PortalLayout portal="employer">
      <Outlet />
    </PortalLayout>
  );
}
