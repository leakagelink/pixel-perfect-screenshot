import { createFileRoute } from "@tanstack/react-router";
import { PassportPage } from "@/features/resume/resume-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/passport")({
  head: () => pageHead("Career Passport", "Your shareable professional profile."),
  component: RoutePage,
});

function RoutePage() {
  return <PassportPage />;
}
