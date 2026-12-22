import { createFileRoute } from "@tanstack/react-router";
import { RoleSelectPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/role")({
  head: () => pageHead("Choose Your Role", "Tell us how you will use the platform."),
  component: RoutePage,
});

function RoutePage() {
  return <RoleSelectPage />;
}
