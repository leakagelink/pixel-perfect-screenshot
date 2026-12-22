import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalLayout } from "@/components/layout/portal-layout";

// Layout for every /publisher page: Task Publisher navigation around the page content.
export const Route = createFileRoute("/publisher")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: PortalRoute,
});

function PortalRoute() {
  return (
    <PortalLayout portal="publisher">
      <Outlet />
    </PortalLayout>
  );
}
