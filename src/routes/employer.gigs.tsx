import { createFileRoute } from "@tanstack/react-router";
import { EmployerGigsPage } from "@/features/employer/employer-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/employer/gigs")({
  head: () => pageHead("Gigs & Tasks", "Short tasks your company published."),
  component: RoutePage,
});

function RoutePage() {
  return <EmployerGigsPage />;
}
