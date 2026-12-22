import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/login")({
  head: () => pageHead("Log In", "Log in to your account."),
  component: RoutePage,
});

function RoutePage() {
  return <LoginPage />;
}
