import { DEMO_TODAY } from "@/constants/brand";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("en-IN");
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const DAY_MS = 86_400_000;

export const formatINR = (amount: number): string => inr.format(amount);
export const formatNumber = (value: number): string => num.format(value);

/** 450000 -> "4.5", 1200000 -> "12" */
const lakhs = (amount: number): string => {
  const value = amount / 100_000;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
};

/** Annual salary range in lakhs per annum, e.g. "₹4.5 – 7 LPA". */
export const formatSalaryRange = (min: number, max: number): string => `₹${lakhs(min)} – ${lakhs(max)} LPA`;
export const formatLPA = (amount: number): string => `₹${lakhs(amount)} LPA`;

export const formatDate = (iso: string): string => dateFmt.format(new Date(`${iso}T00:00:00Z`));

/** Whole days from the demo reference date to the given date (negative = past). */
export const daysFromToday = (iso: string): number =>
  Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${DEMO_TODAY}T00:00:00Z`)) / DAY_MS);

export const formatRelative = (iso: string): string => {
  const diff = daysFromToday(iso);
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return diff < 0 ? `${Math.abs(diff)} days ago` : `In ${diff} days`;
};

export const formatExperience = (min: number, max: number): string =>
  max === 0 ? "Fresher" : `${min}–${max} yrs`;

export const initialsOf = (name: string): string =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
