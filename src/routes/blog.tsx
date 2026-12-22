import { createFileRoute } from "@tanstack/react-router";
import { BlogPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/blog")({
  head: () => pageHead("Blog", "Career advice and platform guides."),
  component: RoutePage,
});

function RoutePage() {
  return <BlogPage />;
}
