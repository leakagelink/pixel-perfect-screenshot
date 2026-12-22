import { BRAND } from "@/constants/brand";

/** Per-route head metadata. */
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · ${BRAND.name}` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · ${BRAND.name}` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
