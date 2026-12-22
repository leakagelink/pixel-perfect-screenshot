import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms of Service", "Rules for using the platform."),
  component: RoutePage,
});

function RoutePage() {
  return <LegalPage kind="terms" />;
}
