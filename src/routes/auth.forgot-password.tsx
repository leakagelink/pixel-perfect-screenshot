import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => pageHead("Forgot Password", "Request a password reset link."),
  component: RoutePage,
});

function RoutePage() {
  return <ForgotPasswordPage />;
}
