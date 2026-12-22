import { createFileRoute } from "@tanstack/react-router";
import { CommunityPage } from "@/features/community/community-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/community")({
  head: () => pageHead("Community", "The job seeker community feed."),
  component: RoutePage,
});

function RoutePage() {
  return <CommunityPage />;
}
