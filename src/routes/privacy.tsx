import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "Privacy Policy",
      "How NearKaam handles personal information, Google Play purchases and AdMob ads.",
    ),
  component: RoutePage,
});

function RoutePage() {
  return <LegalPage kind="privacy" />;
}
