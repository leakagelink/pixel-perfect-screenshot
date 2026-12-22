import { createFileRoute } from "@tanstack/react-router";
import { BRAND } from "@/constants/brand";
import { HomePage } from "@/features/public/home-page";

// The home route ships no og:image, so hosting can supply the project's social preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${BRAND.name} — Jobs, career tools and gigs for India` },
      { name: "description", content: BRAND.description },
      { property: "og:title", content: `${BRAND.name} — Jobs, career tools and gigs for India` },
      { property: "og:description", content: BRAND.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});
