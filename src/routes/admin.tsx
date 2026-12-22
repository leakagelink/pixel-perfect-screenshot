import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalLayout } from "@/components/layout/portal-layout";

// Layout for every /admin page: Admin navigation around the page content.
export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: PortalRoute,
});

function PortalRoute() {
  return (
    <PortalLayout portal="admin">
      <Outlet />
    </PortalLayout>
  );
}
