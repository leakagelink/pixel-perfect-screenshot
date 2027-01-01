import { env } from "@/config/env";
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

const parseDay = (iso: string): number => Date.parse(`${(iso ?? "").slice(0, 10)}T00:00:00Z`);

export const formatDate = (iso: string): string => {
  const time = parseDay(iso);
  return Number.isNaN(time) ? "—" : dateFmt.format(time);
};

/** Today's date in India as YYYY-MM-DD (the fixed demo date in preview mode). */
export const todayISO = (offsetDays = 0): string => {
  const base = env.useMocks ? parseDay(DEMO_TODAY) : Date.now() + 330 * 60_000;
  return new Date(base + offsetDays * DAY_MS).toISOString().slice(0, 10);
};

/** Whole days from today to the given date (negative = past). */
export const daysFromToday = (iso: string): number => Math.round((parseDay(iso) - parseDay(todayISO())) / DAY_MS);

export const formatRelative = (iso: string): string => {
  const diff = daysFromToday(iso);
  if (Number.isNaN(diff)) return "—";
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
