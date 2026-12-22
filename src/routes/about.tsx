import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About Us", "What the platform is and who it serves."),
  component: RoutePage,
});

function RoutePage() {
  return <AboutPage />;
}
