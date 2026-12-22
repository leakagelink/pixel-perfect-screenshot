import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/features/onboarding/onboarding-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/onboarding")({
  head: () => pageHead("Profile Setup", "Nine-step candidate onboarding."),
  component: RoutePage,
});

function RoutePage() {
  return <OnboardingPage />;
}
