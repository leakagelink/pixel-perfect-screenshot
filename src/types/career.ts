import type { ID, Tone } from "./common";

export interface Assessment {
  id: ID;
  name: string;
  category: "Aptitude" | "Communication" | "Technical" | "Business" | "Industry";
  minutes: number;
  questions: number;
  score: number | null;
  takenOn: string | null;
}

export interface DiagnosisFactor {
  key: string;
  label: string;
  score: number;
  summary: string;
  suggestions: string[];
}

export interface SalaryBenchmark {
  role: string;
  city: string;
  industry: string;
  experience: "0-2 yrs" | "3-5 yrs" | "6-10 yrs";
  /** Number of live listings behind these figures. */
  listings?: number;
  low: number;
  median: number;
  high: number;
}

export interface CvDistributionItem {
  id: ID;
  target: string;
  targetType: "Company" | "Consultancy";
  city: string;
  sharedOn: string;
  status: "Queued" | "Shared" | "Viewed" | "Responded" | "Interview invite";
  response: string | null;
}

export interface Rejection {
  id: ID;
  jobTitle: string;
  company: string;
  date: string;
  stage: string;
  feedback: string | null;
  improvements: string[];
  skills: string[];
}

export interface SafetyReport {
  id: ID;
  type: "Fake job" | "Suspicious employer" | "Payment demand" | "AI reply" | "Other";
  subject: string;
  date: string;
  status: "Submitted" | "Under review" | "Action taken" | "Closed";
}

export interface ScamAlert {
  id: ID;
  title: string;
  body: string;
  tone: Tone;
}

export interface InterviewQuestion {
  id: ID;
  track: "HR" | "Technical" | "Role-specific";
  question: string;
  tip: string;
}

export interface AgentMessage {
  id: ID;
  from: "agent" | "user";
  text: string;
  jobIds?: ID[];
}
