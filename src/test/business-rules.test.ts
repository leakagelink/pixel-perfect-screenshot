import { describe, expect, it } from "vitest";
import { ADMOB } from "@/constants/ads";
import { MEMBERSHIPS_FOR_SALE, PLANS } from "@/constants/plans";
import {
  emptyOnboarding,
  profileCompletion,
  validateOnboardingStep,
} from "@/features/onboarding/onboarding-rules";
import { MIN_WITHDRAWAL, withdrawalProblem } from "@/features/wallet/wallet-page";
import type { Application, Job } from "@/types";
import {
  canWatchRewardedAd,
  shouldInsertNativeAd,
  shouldShowPostApplyInterstitial,
} from "@/utils/ads";
import { defaultJobFilters, filterJobs } from "@/utils/filters";
import { formatINR, formatSalaryRange } from "@/utils/format";
import { careerStats } from "@/utils/pipeline";
import { isPlayReviewPhone, normalizeLoginPhone } from "@/utils/review-login";

const job = (overrides: Partial<Job>): Job => ({
  id: "j",
  title: "Accountant",
  companyId: "c",
  company: "Demo Co",
  companyInitials: "DC",
  verified: true,
  city: "Indore",
  distanceKm: 10,
  salaryMin: 300000,
  salaryMax: 500000,
  experienceMin: 0,
  experienceMax: 2,
  education: "Graduate",
  industry: "Finance",
  skills: ["Tally"],
  type: "Full-Time",
  mode: "On-site",
  sector: "Private",
  level: "Fresher",
  featured: false,
  postedOn: "2026-12-01",
  deadline: "2026-12-31",
  description: "",
  responsibilities: [],
  matchScore: 80,
  openings: 1,
  ...overrides,
});

describe("membership plans", () => {
  it("uses the prices and validity the owner specified", () => {
    expect(PLANS.map((p) => [p.name, p.price, p.days])).toEqual([
      ["Free", 0, 0],
      ["Career Plus", 299, 30],
      ["Career Pro", 599, 60],
      ["Career Premium", 999, 90],
    ]);
  });
  it("makes every paid plan ad-free and keeps the free plan ad-supported", () => {
    expect(PLANS.filter((p) => p.price > 0).every((p) => p.adFree)).toBe(true);
    expect(PLANS.find((p) => p.id === "free")?.adFree).toBe(false);
  });
  it("keeps membership plans off sale while the app is free", () => {
    expect(MEMBERSHIPS_FOR_SALE).toBe(false);
  });
});

describe("job filters", () => {
  const jobs = [
    job({ id: "a" }),
    job({ id: "b", city: "Pune", sector: "Government", salaryMax: 250000 }),
    job({ id: "c", distanceKm: 40, mode: "Remote" }),
  ];
  it("returns everything with default filters", () => {
    expect(filterJobs(jobs, defaultJobFilters)).toHaveLength(3);
  });
  it("filters by city, sector, distance and minimum salary", () => {
    expect(filterJobs(jobs, { ...defaultJobFilters, city: "Pune" }).map((j) => j.id)).toEqual([
      "b",
    ]);
    expect(
      filterJobs(jobs, { ...defaultJobFilters, sector: "Government" }).map((j) => j.id),
    ).toEqual(["b"]);
    expect(filterJobs(jobs, { ...defaultJobFilters, maxDistance: 20 }).map((j) => j.id)).toEqual([
      "a",
      "b",
    ]);
    expect(filterJobs(jobs, { ...defaultJobFilters, minSalary: 300000 }).map((j) => j.id)).toEqual([
      "a",
      "c",
    ]);
  });
  it("searches title, company and skills", () => {
    expect(filterJobs(jobs, { ...defaultJobFilters, query: "tally" })).toHaveLength(3);
    expect(filterJobs(jobs, { ...defaultJobFilters, query: "nurse" })).toHaveLength(0);
  });
});

describe("wallet withdrawals", () => {
  it("rejects amounts below the minimum or above the available balance", () => {
    expect(withdrawalProblem(MIN_WITHDRAWAL - 1, 5000)).not.toBeNull();
    expect(withdrawalProblem(6000, 5000)).not.toBeNull();
    expect(withdrawalProblem(0, 5000)).not.toBeNull();
  });
  it("allows an amount between the minimum and the balance", () => {
    expect(withdrawalProblem(MIN_WITHDRAWAL, 5000)).toBeNull();
    expect(withdrawalProblem(5000, 5000)).toBeNull();
  });
});

describe("candidate onboarding", () => {
  it("blocks the personal step until name, mobile and city are valid", () => {
    expect(validateOnboardingStep(0, emptyOnboarding)).not.toBeNull();
    expect(
      validateOnboardingStep(0, {
        ...emptyOnboarding,
        fullName: "Ananya Mishra",
        phone: "12345",
        city: "Indore",
      }),
    ).toMatch(/mobile/i);
    expect(
      validateOnboardingStep(0, {
        ...emptyOnboarding,
        fullName: "Ananya Mishra",
        phone: "9876543210",
        city: "Indore",
      }),
    ).toBeNull();
  });
  it("requires role and company unless the candidate is a fresher", () => {
    expect(validateOnboardingStep(2, { ...emptyOnboarding, fresher: true })).toBeNull();
    expect(validateOnboardingStep(2, { ...emptyOnboarding, fresher: false })).not.toBeNull();
  });
  it("keeps the resume step optional and reports completion as a percentage", () => {
    expect(validateOnboardingStep(6, emptyOnboarding)).toBeNull();
    expect(profileCompletion(emptyOnboarding)).toBeLessThan(50);
  });
});

describe("career stats and formatting", () => {
  const app = (status: Application["status"]): Application => ({
    id: status,
    jobId: "j",
    jobTitle: "t",
    company: "c",
    city: "x",
    status,
    appliedOn: "2026-12-01",
    updatedOn: "2026-12-02",
    candidate: "n",
  });
  it("counts responses, interviews and offers from application statuses", () => {
    const stats = careerStats([
      app("Applied"),
      app("Resume Viewed"),
      app("Interview"),
      app("Offer"),
      app("Rejected"),
    ]);
    expect(stats).toMatchObject({
      applications: 5,
      responses: 4,
      interviews: 1,
      offers: 1,
      responseRate: 80,
    });
  });
  it("formats rupees and salary ranges the Indian way", () => {
    expect(formatINR(123456)).toBe("₹1,23,456");
    expect(formatSalaryRange(450000, 700000)).toBe("₹4.5 – 7 LPA");
  });
});

describe("ad placement rules", () => {
  it("keeps the AdMob units the owner provided and does not define an app-open unit", () => {
    expect(ADMOB.publisherId).toBe("pub-1475323931624357");
    expect(ADMOB.appId).toBe("ca-app-pub-1475323931624357~8178753084");
    expect(ADMOB.units).toEqual({
      banner: "ca-app-pub-1475323931624357/3890501206",
      native: "ca-app-pub-1475323931624357/2142305261",
      rewarded: "ca-app-pub-1475323931624357/3056940843",
      interstitial: "ca-app-pub-1475323931624357/5698406893",
    });
    expect("appOpen" in ADMOB.units).toBe(false);
  });
  it("inserts a native ad after every sixth item, or once on a short list", () => {
    expect(shouldInsertNativeAd(5, 8)).toBe(true);
    expect(shouldInsertNativeAd(4, 8)).toBe(false);
    expect(shouldInsertNativeAd(2, 3)).toBe(true);
  });
  it("shows a post-apply interstitial only after every third successful application", () => {
    expect(shouldShowPostApplyInterstitial(1)).toBe(false);
    expect(shouldShowPostApplyInterstitial(2)).toBe(false);
    expect(shouldShowPostApplyInterstitial(3)).toBe(true);
    expect(shouldShowPostApplyInterstitial(6)).toBe(true);
  });
  it("caps rewarded ads per day", () => {
    expect(canWatchRewardedAd(4)).toBe(true);
    expect(canWatchRewardedAd(5)).toBe(false);
  });
});

describe("play review login", () => {
  it("treats 919111122222 and 9111122222 as the same review number", () => {
    expect(normalizeLoginPhone("919111122222")).toBe("9111122222");
    expect(normalizeLoginPhone("+91 9111122222")).toBe("9111122222");
    expect(isPlayReviewPhone("919111122222")).toBe(true);
    expect(isPlayReviewPhone("9876543210")).toBe(false);
  });
});
