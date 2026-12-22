import { createFileRoute } from "@tanstack/react-router";
import { GigDetailPage } from "@/features/gigs/gig-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/gigs/$gigId")({
  head: () => pageHead("Gig Details", "Pay, duration, requirements and how to take up this gig."),
  component: RoutePage,
});

function RoutePage() {
  const { gigId } = Route.useParams();
  return <GigDetailPage gigId={gigId} />;
}
