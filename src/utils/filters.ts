import type { Gig, Job } from "@/types";

export interface JobFilters {
  query: string;
  city: string;
  maxDistance: number;
  minSalary: number;
  education: string;
  maxExperience: number;
  industry: string;
  type: string;
  mode: string;
  sector: string;
  level: string;
}

export const ALL = "All";

export const defaultJobFilters: JobFilters = {
  query: "",
  city: ALL,
  maxDistance: 50,
  minSalary: 0,
  education: ALL,
  maxExperience: 15,
  industry: ALL,
  type: ALL,
  mode: ALL,
  sector: ALL,
  level: ALL,
};

const matches = (selected: string, value: string): boolean => selected === ALL || selected === value;

/** Pure job filtering — kept out of UI components so the backend can take it over later. */
export function filterJobs(jobs: readonly Job[], f: JobFilters): Job[] {
  const q = f.query.trim().toLowerCase();
  return jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${job.skills.join(" ")} ${job.industry}`.toLowerCase();
    return (
      (q === "" || text.includes(q)) &&
      matches(f.city, job.city) &&
      job.distanceKm <= f.maxDistance &&
      job.salaryMax >= f.minSalary &&
      matches(f.education, job.education) &&
      job.experienceMin <= f.maxExperience &&
      matches(f.industry, job.industry) &&
      matches(f.type, job.type) &&
      matches(f.mode, job.mode) &&
      matches(f.sector, job.sector) &&
      matches(f.level, job.level)
    );
  });
}

export interface GigFilters {
  query: string;
  group: string;
  category: string;
  city: string;
  difficulty: string;
  remoteOnly: boolean;
}

export const defaultGigFilters: GigFilters = {
  query: "",
  group: ALL,
  category: ALL,
  city: ALL,
  difficulty: ALL,
  remoteOnly: false,
};

export function filterGigs(gigs: readonly Gig[], f: GigFilters): Gig[] {
  const q = f.query.trim().toLowerCase();
  return gigs.filter(
    (gig) =>
      (q === "" || `${gig.title} ${gig.category} ${gig.publisher}`.toLowerCase().includes(q)) &&
      matches(f.group, gig.group) &&
      matches(f.category, gig.category) &&
      matches(f.city, gig.city) &&
      matches(f.difficulty, gig.difficulty) &&
      (!f.remoteOnly || gig.remote),
  );
}

export const uniqueValues = <T,>(items: readonly T[], get: (item: T) => string): string[] =>
  Array.from(new Set(items.map(get))).sort();
