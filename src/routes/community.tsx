import { createFileRoute } from "@tanstack/react-router";
import { CommunityPublicPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/community")({
  head: () => pageHead("Community", "A careers community for job seekers."),
  component: RoutePage,
});

function RoutePage() {
  return <CommunityPublicPage />;
}
