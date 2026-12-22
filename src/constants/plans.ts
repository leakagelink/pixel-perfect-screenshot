import type { Plan } from "@/types";

/**
 * Membership plans. Prices and validity are configuration, not UI text:
 * change them here (or serve them from the API) and every screen updates.
 */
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
      "AI resume optimization",
      "Advanced job matching",
      "Priority profile visibility",
      "Job alerts",
      "Recruiter outreach",
      "CV distribution",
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
      "Human CV review",
      "Advanced AI assistance",
      "Interview preparation",
      "Skill gap analysis",
      "Application assistance",
      "Progress reports",
    ],
    adFree: true,
    highlighted: true,
  },
  {
    id: "premium",
    name: "Career Premium",
    price: 999,
    days: 90,
    tagline: "Dedicated career support",
    includes: "Everything in Career Pro",
    features: [
      "Dedicated career support",
      "Targeted employer outreach",
      "Interview scheduling assistance",
      "Weekly application reports",
      "Human-assisted career support",
    ],
    adFree: true,
    highlighted: false,
  },
];
