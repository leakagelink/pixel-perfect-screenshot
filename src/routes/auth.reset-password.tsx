import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/reset-password")({
  head: () => pageHead("Reset Password", "Set a new password."),
  component: RoutePage,
});

function RoutePage() {
  return <ResetPasswordPage />;
}
