import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact Us", "Get in touch with the team."),
  component: RoutePage,
});

function RoutePage() {
  return <ContactPage />;
}
