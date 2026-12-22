import { createFileRoute } from "@tanstack/react-router";
import { VerifyPhonePage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/auth/verify-phone")({
  head: () => pageHead("Verify Phone", "Confirm your mobile number with an OTP."),
  component: RoutePage,
});

function RoutePage() {
  return <VerifyPhonePage />;
}
