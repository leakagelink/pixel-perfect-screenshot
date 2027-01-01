import type { ID } from "./common";

export interface CandidateProfile {
  id: ID;
  name: string;
  initials: string;
  headline: string;
  city: string;
  experienceYears: number;
  education: string;
  skills: string[];
  expectedSalary: number;
  appliedFor: string;
  stage: "New" | "Screening" | "Shortlisted" | "Interview" | "Offer" | "Hired" | "Rejected";
  matchScore: number;
  /** CV can only be opened when the candidate has given sharing consent. */
  cvConsent: boolean;
  lastActive: string;
  appliedOn?: string;
}

export interface CommunityComment {
  id: ID;
  author: string;
  body: string;
  date: string;
}

export type PostCategory =
  | "Success Story"
  | "Job Vacancy"
  | "Interview Experience"
  | "Salary Discussion"
  | "Career Discussion"
  | "Employee Referral";

export interface CommunityPost {
  id: ID;
  author: string;
  authorInitials: string;
  authorHeadline: string;
  city: string;
  category: PostCategory;
  body: string;
  likes: number;
  liked: boolean;
  following: boolean;
  reported: boolean;
  moderation: "Published" | "Under review";
  comments: CommunityComment[];
  mine?: boolean;
  date: string;
}

export interface PassportEntry {
  title: string;
  org: string;
  period: string;
  detail: string;
}

export interface CareerPassport {
  name: string;
  headline: string;
  city: string;
  about: string;
  skills: string[];
  education: PassportEntry[];
  experience: PassportEntry[];
  certifications: PassportEntry[];
  portfolio: PassportEntry[];
}
