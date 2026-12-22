import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalLayout } from "@/components/layout/portal-layout";

// Layout for every /consultancy page: Consultancy navigation around the page content.
export const Route = createFileRoute("/consultancy")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: PortalRoute,
});

function PortalRoute() {
  return (
    <PortalLayout portal="consultancy">
      <Outlet />
    </PortalLayout>
  );
}
