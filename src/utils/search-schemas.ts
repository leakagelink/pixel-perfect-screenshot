import { z } from "zod";
import { ALL, defaultGigFilters, defaultJobFilters, type GigFilters, type JobFilters } from "./filters";

/** URL search params for job search. Every field is optional; defaults live in utils/filters. */
export const jobSearchSchema = z.object({
  q: z.string().optional(),
  city: z.string().optional(),
  type: z.string().optional(),
  mode: z.string().optional(),
  sector: z.string().optional(),
  level: z.string().optional(),
  industry: z.string().optional(),
  education: z.string().optional(),
  salary: z.coerce.number().optional(),
  distance: z.coerce.number().optional(),
  exp: z.coerce.number().optional(),
  sort: z.string().optional(),
  page: z.coerce.number().optional(),
});
export type JobSearch = z.infer<typeof jobSearchSchema>;

export const jobSearchToFilters = (s: JobSearch): JobFilters => ({
  query: s.q ?? defaultJobFilters.query,
  city: s.city ?? ALL,
  type: s.type ?? ALL,
  mode: s.mode ?? ALL,
  sector: s.sector ?? ALL,
  level: s.level ?? ALL,
  industry: s.industry ?? ALL,
  education: s.education ?? ALL,
  minSalary: s.salary ?? defaultJobFilters.minSalary,
  maxDistance: s.distance ?? defaultJobFilters.maxDistance,
  maxExperience: s.exp ?? defaultJobFilters.maxExperience,
});

export const gigSearchSchema = z.object({
  q: z.string().optional(),
  group: z.string().optional(),
  category: z.string().optional(),
  city: z.string().optional(),
  difficulty: z.string().optional(),
  remote: z.boolean().optional(),
  page: z.coerce.number().optional(),
});
export type GigSearch = z.infer<typeof gigSearchSchema>;

export const gigSearchToFilters = (s: GigSearch): GigFilters => ({
  query: s.q ?? defaultGigFilters.query,
  group: s.group ?? ALL,
  category: s.category ?? ALL,
  city: s.city ?? ALL,
  difficulty: s.difficulty ?? ALL,
  remoteOnly: s.remote ?? false,
});

/** Turns "All" back into an absent URL param. */
export const orUndefined = (value: string): string | undefined => (value === ALL || value === "" ? undefined : value);
