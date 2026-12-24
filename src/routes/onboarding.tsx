import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingPage } from "@/features/onboarding/onboarding-page";
import { sessionStore } from "@/services/api/session";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/onboarding")({
  head: () => pageHead("Profile Setup", "Nine-step candidate onboarding."),
  component: RoutePage,
});

function RoutePage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!sessionStore.getAccessToken()) {
      void navigate({ to: "/auth/login", search: { redirect: "/onboarding" } });
      return;
    }
    setReady(true);
  }, [navigate]);

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-4 text-sm text-muted-foreground">
        Checking your account…
      </div>
    );
  }

  return <OnboardingPage />;
}
