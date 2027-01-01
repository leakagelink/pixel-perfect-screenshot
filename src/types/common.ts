export type ID = string;
export type Role = "candidate" | "employer" | "consultancy" | "publisher" | "admin" | "superadmin";
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "brand";
export type ThemeMode = "light" | "dark";

export interface NotificationItem {
  id: ID;
  category:
    | "Job Alerts"
    | "Application Updates"
    | "Interviews"
    | "Recruiter Messages"
    | "Gig Opportunities"
    | "Task Deadlines"
    | "Task Approvals"
    | "Payments"
    | "Membership"
    | "Community"
    | "Career Reminders"
    | "Support";
  title: string;
  body: string;
  date: string;
  read: boolean;
}

export interface TimelineEntry {
  id: ID;
  title: string;
  detail: string;
  date: string;
  tone: Tone;
}

export interface SeriesPoint {
  label: string;
  value: number;
  secondary?: number;
}
