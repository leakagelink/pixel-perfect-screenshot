import type { ID, Role } from "./common";
import type { CareerPassport } from "./people";
import type { InterestStatus, Interview, Job, JobType, WorkMode } from "./work";

export type SelectableRole = Extract<Role, "candidate" | "employer" | "consultancy" | "publisher">;

export interface AccountSettings {
  name: string;
  email: string;
  phone: string;
  city: string;
  workMode: string;
  /** Annual INR, 0 when not set. */
  expectedSalary: number;
  openToGigs: boolean;
  jobAlerts: boolean;
  profileVisible: boolean;
  showSalary: boolean;
  showCityInCommunity: boolean;
  cvEmployers: boolean;
  cvConsultancies: boolean;
  aiProcessing: boolean;
  inAppNotifications: boolean;
}
export type AccountSettingsPatch = Partial<Omit<AccountSettings, "phone">>;

export interface OnboardingInput {
  fullName: string;
  phone: string;
  city: string;
  qualification: string;
  institute: string;
  passingYear: string;
  fresher: boolean;
  lastRole: string;
  lastCompany: string;
  experienceYears: number;
  skills: string[];
  locations: string[];
  expectedSalary: number;
  resumeFileName: string | null;
  jobTypes: string[];
  workMode: string;
  openToGigs: boolean;
  about?: string;
}

export interface SupportTicket {
  id: ID;
  topic: string;
  body: string;
  status: string;
  date: string;
}

export interface PayoutMethod {
  accountHolder: string;
  upiId: string;
}

export interface AssessmentQuestion {
  question: string;
  options: string[];
}
export interface AssessmentResult {
  score: number;
  correct: number;
  total: number;
  /** Index of the right option for each question. */
  answers: number[];
}

export interface InterviewPractice {
  id: ID;
  track: string;
  answered: number;
  feedback: string;
  date: string;
}
export interface InterviewPracticeInput {
  track: string;
  answers: { question: string; answer: string }[];
}

export interface AgentUsage {
  used: number;
  limit: number;
  rewardsToday: number;
  rewardCap: number;
  /** Extra messages granted for one rewarded ad. */
  rewardSize: number;
  /** "ai" when a model provider is configured, otherwise "guide". */
  mode: "ai" | "guide";
}

export interface OpportunityInterestItem {
  id: ID;
  name: string;
  headline: string;
  city: string;
  phone: string;
  status: InterestStatus;
  date: string;
}

export type VerificationState = "Pending" | "Verified" | "Rejected";

export interface CompanyDraft {
  name: string;
  industry: string;
  city: string;
  size: string;
  website: string;
  about: string;
}
export interface EmployerCompany extends CompanyDraft {
  id: ID;
  verification: VerificationState;
}

export interface JobDraft {
  title: string;
  type: JobType;
  mode: WorkMode;
  openings: number;
  education: string;
  experienceMin: number;
  skills: string[];
  city: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
}
export interface EmployerJob extends Job {
  status: "Under review" | "Active" | "Closed" | "Expired" | "Rejected";
  applicants: number;
}

export interface InterviewDraft {
  /** CandidateProfile.id in the recruiter's workspace. */
  candidateId: ID;
  date: string;
  time: string;
  mode: Interview["mode"];
  round: string;
}

export interface CandidateResume {
  resume: CareerPassport;
  coverNote: string;
  phone: string;
  email: string;
}

export interface ConsultancyDraft {
  name: string;
  city: string;
  about: string;
}
export interface ConsultancyProfile extends ConsultancyDraft {
  id: ID;
  verification: VerificationState;
}
export interface RequirementDraft {
  title: string;
  city: string;
  openings: number;
}
export interface Requirement extends RequirementDraft {
  id: ID;
  status: "Open" | "Closed";
  createdOn: string;
}
export interface RecruiterNote {
  id: ID;
  candidate: string;
  body: string;
  date: string;
}

export interface AdminAction {
  id: string;
  label: string;
  destructive?: boolean;
  /** Row statuses this action applies to. */
  when: string[];
  /** Ask the admin for a note before running. */
  needsNote?: boolean;
}
