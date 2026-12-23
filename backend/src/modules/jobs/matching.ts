export interface MatchProfile {
  skills: string[];
  city: string;
  expectedSalary: number;
  educationLevel: string;
  experienceYears: number;
}

export interface MatchJob {
  skills: string[];
  city: string;
  salaryMin: number;
  salaryMax: number;
  education: string;
  experienceMin: number;
  experienceMax: number;
}

export function matchScore(profile: MatchProfile | null, job: MatchJob): number {
  if (!profile) return 50;
  let score = 40;
  const skillHits = job.skills.filter((skill) => profile.skills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())).length;
  score += Math.min(30, skillHits * 10);
  if (profile.city && profile.city.toLowerCase() === job.city.toLowerCase()) score += 10;
  if (profile.expectedSalary >= job.salaryMin && profile.expectedSalary <= job.salaryMax + 100000) score += 10;
  if (profile.experienceYears >= job.experienceMin && profile.experienceYears <= Math.max(job.experienceMax, job.experienceMin)) score += 10;
  return Math.max(0, Math.min(99, score));
}
