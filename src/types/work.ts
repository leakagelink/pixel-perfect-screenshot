import type { ID } from "./common";

export type JobType = "Full-Time" | "Part-Time" | "Internship" | "Apprenticeship" | "Temporary" | "Contract";
export type WorkMode = "On-site" | "Remote" | "Hybrid" | "Work From Home";
/** NearKaam lists private-sector jobs only. */
export type JobSector = "Private";
export type JobLevel = "Fresher" | "Experienced";

export type TrustStatus = "verified" | "partial" | "unverified";
export interface TrustIndicator {
  key: string;
  label: string;
  status: TrustStatus;
  detail: string;
}

export interface Company {
  id: ID;
  name: string;
  initials: string;
  industry: string;
  city: string;
  size: string;
  founded: number;
  verified: boolean;
  about: string;
  openRoles: number;
  trust: TrustIndicator[];
}

export interface Job {
  id: ID;
  title: string;
  companyId: ID;
  company: string;
  companyInitials: string;
  verified: boolean;
  city: string;
  distanceKm: number;
  /** Annual salary in INR. */
  salaryMin: number;
  salaryMax: number;
  experienceMin: number;
  experienceMax: number;
  education: string;
  industry: string;
  skills: string[];
  type: JobType;
  mode: WorkMode;
  sector: JobSector;
  level: JobLevel;
  featured: boolean;
  postedOn: string;
  deadline: string;
  description: string;
  responsibilities: string[];
  matchScore: number;
  openings: number;
}

export type ApplicationStatus =
  | "Saved"
  | "Applied"
  | "Received"
  | "Resume Viewed"
  | "Shortlisted"
  | "Interview"
  | "Selected"
  | "Offer"
  | "Hired"
  | "Rejected"
  | "Withdrawn";

export interface Application {
  id: ID;
  jobId: ID;
  jobTitle: string;
  company: string;
  city: string;
  status: ApplicationStatus;
  appliedOn: string;
  updatedOn: string;
  candidate: string;
}

export interface Interview {
  id: ID;
  jobTitle: string;
  company: string;
  candidate: string;
  date: string;
  time: string;
  mode: "Video" | "Phone" | "In person";
  round: string;
  status: "Scheduled" | "Completed" | "Awaiting confirmation" | "Cancelled";
}

export type GigGroup = "Microtasks" | "Local Gigs" | "Digital Gigs" | "Student Opportunities";
export type EarnKind =
  | "Microtask"
  | "Part-time job"
  | "Freelance project"
  | "Temporary work"
  | "Paid internship"
  | "Local gig"
  | "Weekend job";
export type Difficulty = "Easy" | "Medium" | "Advanced";

export interface Gig {
  id: ID;
  title: string;
  group: GigGroup;
  category: string;
  kind: EarnKind;
  publisher: string;
  verified: boolean;
  pay: number;
  payUnit: "per task" | "per day" | "per hour" | "fixed";
  duration: string;
  city: string;
  remote: boolean;
  difficulty: Difficulty;
  deadline: string;
  requirements: string[];
  description: string;
  instructions: string[];
  slots: number;
  popular: boolean;
}

export type TaskStatus = "Active" | "Submitted" | "Approved" | "Rejected" | "Disputed";
export interface WorkerTask {
  id: ID;
  gigId: ID;
  title: string;
  publisher: string;
  pay: number;
  deadline: string;
  status: TaskStatus;
  feedback: string | null;
}

export type SubmissionStatus = "Pending" | "Approved" | "Rejected" | "Disputed";
export interface Submission {
  id: ID;
  taskTitle: string;
  worker: string;
  workerCity: string;
  completedTasks: number;
  submittedOn: string;
  files: string[];
  note: string;
  pay: number;
  status: SubmissionStatus;
  feedback: string | null;
}

export interface PublisherTask {
  id: ID;
  title: string;
  category: string;
  budget: number;
  spent: number;
  workersNeeded: number;
  workersAssigned: number;
  deadline: string;
  status: "Draft" | "Active" | "In review" | "Completed" | "Paused" | "Rejected";
}

export interface TaskDraft {
  title: string;
  category: string;
  description: string;
  budget: number;
  workersNeeded: number;
  deadline: string;
  requirements: string;
  /** Empty or "Remote" for online work. */
  city?: string;
}

export type OpportunityKind =
  | "Employee Referral"
  | "Local Hiring"
  | "Temporary Job"
  | "Part-Time"
  | "Freelance"
  | "Paid Internship";
export type InterestStatus = "Interest sent" | "Employer reviewing" | "Shortlisted" | "Not selected";

export interface Opportunity {
  id: ID;
  title: string;
  kind: OpportunityKind;
  company: string;
  city: string;
  sharedBy: string;
  verified: boolean;
  employerAuthorized: boolean;
  postedOn: string;
  description: string;
  pay: string;
  status: "Open" | "Under review" | "Closed";
  interested: number;
  myInterest: InterestStatus | null;
  mine?: boolean;
}

export interface OpportunityDraft {
  title: string;
  kind: OpportunityKind;
  company: string;
  city: string;
  description: string;
  pay: string;
}
