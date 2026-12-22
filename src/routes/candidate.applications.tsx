import { createFileRoute } from "@tanstack/react-router";
import { ApplicationsPage } from "@/features/candidate/applications-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/applications")({
  head: () => pageHead("My Applications", "Track every application."),
  component: RoutePage,
});

function RoutePage() {
  return <ApplicationsPage />;
}
