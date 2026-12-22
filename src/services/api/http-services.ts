/**
 * Real API services. `jobs` is the reference implementation: copy its shape for each module,
 * add it here, and it replaces the mock automatically when VITE_USE_MOCKS=false.
 */
import type { Application, Company, Interview, Job } from "@/types";
import type { JobsService, Services } from "./contracts";
import { endpoints } from "./endpoints";
import { http } from "./http-client";

const jobs: JobsService = {
  list: () => http.get<Job[]>(endpoints.jobs.list),
  get: (id) => http.get<Job | null>(endpoints.jobs.detail(id)),
  listCompanies: () => http.get<Company[]>(endpoints.companies.list),
  getCompany: (id) => http.get<Company | null>(endpoints.companies.detail(id)),
  listApplications: () => http.get<Application[]>(endpoints.applications.list),
  listInterviews: () => http.get<Interview[]>(endpoints.interviews.list),
  listSavedIds: () => http.get<string[]>(endpoints.jobs.saved),
  toggleSaved: (jobId) => http.post<string[]>(endpoints.jobs.saved, { jobId }),
  apply: (jobId) => http.post<Application>(endpoints.jobs.apply(jobId)),
};

export const httpServices: Partial<Services> = { jobs };
