import { PIPELINE_STATUSES } from "@/constants/catalog";
import type { Application, ApplicationStatus, SeriesPoint, TimelineEntry } from "@/types";
import { toneForStatus } from "./status";

const RESPONDED: ApplicationStatus[] = ["Resume Viewed", "Shortlisted", "Interview", "Selected", "Offer", "Hired", "Rejected"];

/** Number of applications at each pipeline stage, in pipeline order. */
export const pipelineCounts = (applications: readonly Application[]): SeriesPoint[] =>
  PIPELINE_STATUSES.filter((status) => status !== "Saved").map((status) => ({ label: status, value: applications.filter((a) => a.status === status).length }));

export interface CareerStats {
  applications: number;
  responses: number;
  interviews: number;
  shortlists: number;
  offers: number;
  hired: number;
  /** Share of applications that received any employer response, 0–100. */
  responseRate: number;
}

export function careerStats(applications: readonly Application[]): CareerStats {
  const count = (...statuses: ApplicationStatus[]) => applications.filter((a) => statuses.includes(a.status)).length;
  const responses = count(...RESPONDED);
  return {
    applications: applications.length,
    responses,
    interviews: count("Interview"),
    shortlists: count("Shortlisted"),
    offers: count("Offer", "Selected"),
    hired: count("Hired"),
    responseRate: applications.length === 0 ? 0 : Math.round((responses / applications.length) * 100),
  };
}

export const applicationTimeline = (applications: readonly Application[], limit = 6): TimelineEntry[] =>
  [...applications]
    .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
    .slice(0, limit)
    .map((a) => ({ id: a.id, title: `${a.status}: ${a.jobTitle}`, detail: `${a.company} · ${a.city}`, date: a.updatedOn, tone: toneForStatus(a.status) }));
