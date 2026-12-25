import type { Plan } from "@/types";

/**
 * Membership plans. Prices and validity are configuration, not UI text:
 * change them here (or serve them from the API) and every screen updates.
 */
export const PLAY_PRODUCT_IDS = {
  plus: "career_plus",
  pro: "career_pro",
  premium: "career_premium",
} as const;

/** Paid memberships are not sold in the app for now. NearKaam stays free. */
export const MEMBERSHIPS_FOR_SALE = false;

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    days: 0,
    tagline: "Start your search",
    includes: null,
    features: [
      "Basic job search",
      "Basic profile",
      "Basic resume",
      "Limited job applications",
      "Basic matching",
      "Community access",
      "Limited gig access",
      "Ad-supported experience",
    ],
    adFree: false,
    highlighted: false,
  },
  {
    id: "plus",
    name: "Career Plus",
    price: 299,
    days: 30,
    tagline: "Get noticed faster",
    includes: null,
    features: [
      "Ad-free experience",
      "Higher daily AI career-agent usage",
      "CV distribution with your consent",
      "Email support at hello@nearkaam.online",
    ],
    adFree: true,
    highlighted: false,
  },
  {
    id: "pro",
    name: "Career Pro",
    price: 599,
    days: 60,
    tagline: "Guided job search",
    includes: "Everything in Career Plus",
    features: [
      "Higher AI usage than Career Plus",
      "Interview practice",
      "Career diagnosis from your profile and applications",
      "Salary comparison tools",
    ],
    adFree: true,
    highlighted: true,
  },
  {
    id: "premium",
    name: "Career Premium",
    price: 999,
    days: 90,
    tagline: "Highest career-tool limits",
    includes: "Everything in Career Pro",
    features: [
      "Highest daily AI career-agent usage",
      "Ad-free for 90 days",
      "CV distribution with your consent",
      "Email support at hello@nearkaam.online",
    ],
    adFree: true,
    highlighted: false,
  },
];
