import { createFileRoute } from "@tanstack/react-router";
import { VerifyEmailPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/verify-email")({
  head: () => pageHead("Verify Email", "Confirm your email address."),
  component: RoutePage,
});

function RoutePage() {
  return <VerifyEmailPage />;
}
