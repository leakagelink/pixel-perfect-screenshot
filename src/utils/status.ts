import type { Tone } from "@/types";

const TONES: Record<Tone, string[]> = {
  success: ["Active", "Verified", "Approved", "Paid", "Hired", "Offer", "Selected", "Completed", "Resolved", "Published", "Sent", "Responded", "Interview invite", "Action taken", "Open", "verified"],
  info: ["Applied", "Received", "Resume Viewed", "Shared", "Viewed", "Scheduled", "Processing", "In progress", "In review", "Interview", "Submitted", "Requested", "Interest sent", "Screening", "New", "Low"],
  brand: ["Shortlisted", "Featured"],
  warning: ["Pending", "Pending verification", "Under review", "Employer reviewing", "Awaiting confirmation", "Documents requested", "Queued", "Paused", "On hold", "Draft", "Invited", "Disputed", "Medium", "partial", "Reverted", "Saved"],
  danger: ["Rejected", "Suspended", "Flagged", "Failed", "Removed", "Cancelled", "Not selected", "High", "unverified", "Refunded"],
  neutral: ["Closed", "Withdrawn", "Expired", "Read"],
};

const lookup = new Map<string, Tone>();
(Object.keys(TONES) as Tone[]).forEach((tone) => TONES[tone].forEach((status) => lookup.set(status, tone)));

/** One place that decides how every status in the product is coloured. */
export const toneForStatus = (status: string): Tone => lookup.get(status) ?? "neutral";
