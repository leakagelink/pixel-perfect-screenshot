import { createFileRoute } from "@tanstack/react-router";
import { ConsultancyProfilePage } from "@/features/consultancy/consultancy-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/consultancy/profile")({
  head: () => pageHead("Consultancy Profile", "Profile and verification."),
  component: RoutePage,
});

function RoutePage() {
  return <ConsultancyProfilePage />;
}
