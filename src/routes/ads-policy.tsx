import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/ads-policy")({
  head: () => pageHead("Ads Policy", "How Google AdMob ads work on NearKaam."),
  component: RoutePage,
});

function RoutePage() {
  return <LegalPage kind="ads" />;
}
