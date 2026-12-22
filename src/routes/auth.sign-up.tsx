import { createFileRoute } from "@tanstack/react-router";
import { SignUpPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/sign-up")({
  head: () => pageHead("Sign Up", "Create your account."),
  component: RoutePage,
});

function RoutePage() {
  return <SignUpPage />;
}
