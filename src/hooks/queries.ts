import { queryOptions } from "@tanstack/react-query";
import { services } from "@/services";

/** Query definitions. Keys are grouped by module so mutations can invalidate a whole module. */
export const q = {
  jobs: () => queryOptions({ queryKey: ["jobs", "list"], queryFn: () => services.jobs.list() }),
  job: (id: string) =>
    queryOptions({ queryKey: ["jobs", "detail", id], queryFn: () => services.jobs.get(id) }),
  companies: () =>
    queryOptions({ queryKey: ["companies", "list"], queryFn: () => services.jobs.listCompanies() }),
  company: (id: string) =>
    queryOptions({
      queryKey: ["companies", "detail", id],
      queryFn: () => services.jobs.getCompany(id),
    }),
  applications: () =>
    queryOptions({ queryKey: ["applications"], queryFn: () => services.jobs.listApplications() }),
  interviews: () =>
    queryOptions({ queryKey: ["interviews"], queryFn: () => services.jobs.listInterviews() }),
  savedJobIds: () =>
    queryOptions({ queryKey: ["saved"], queryFn: () => services.jobs.listSavedIds() }),
  gigs: () => queryOptions({ queryKey: ["gigs", "list"], queryFn: () => services.gigs.list() }),
  gig: (id: string) =>
    queryOptions({ queryKey: ["gigs", "detail", id], queryFn: () => services.gigs.get(id) }),
  myTasks: () =>
    queryOptions({ queryKey: ["tasks", "list"], queryFn: () => services.gigs.listMyTasks() }),
  myTask: (id: string) =>
    queryOptions({ queryKey: ["tasks", "detail", id], queryFn: () => services.gigs.getMyTask(id) }),
  publisherTasks: () =>
    queryOptions({
      queryKey: ["publisher", "tasks"],
      queryFn: () => services.publisher.listTasks(),
    }),
  submissions: () =>
    queryOptions({
      queryKey: ["publisher", "submissions"],
      queryFn: () => services.publisher.listSubmissions(),
    }),
  opportunities: () =>
    queryOptions({
      queryKey: ["opportunities", "list"],
      queryFn: () => services.opportunities.list(),
    }),
  opportunity: (id: string) =>
    queryOptions({
      queryKey: ["opportunities", "detail", id],
      queryFn: () => services.opportunities.get(id),
    }),
  posts: () =>
    queryOptions({ queryKey: ["community"], queryFn: () => services.community.listPosts() }),
  wallet: () =>
    queryOptions({ queryKey: ["wallet", "summary"], queryFn: () => services.wallet.summary() }),
  transactions: () =>
    queryOptions({
      queryKey: ["wallet", "transactions"],
      queryFn: () => services.wallet.transactions(),
    }),
  payouts: () =>
    queryOptions({ queryKey: ["wallet", "payouts"], queryFn: () => services.wallet.payouts() }),
  earnings: () =>
    queryOptions({
      queryKey: ["wallet", "earnings"],
      queryFn: () => services.wallet.earningsSeries(),
    }),
  subscription: () =>
    queryOptions({
      queryKey: ["subscription"],
      queryFn: () => services.subscription.current(),
    }),
  invoices: () =>
    queryOptions({
      queryKey: ["subscription", "invoices"],
      queryFn: () => services.subscription.invoices(),
    }),
  assessments: () =>
    queryOptions({
      queryKey: ["career", "assessments"],
      queryFn: () => services.career.assessments(),
    }),
  diagnosis: () =>
    queryOptions({ queryKey: ["career", "diagnosis"], queryFn: () => services.career.diagnosis() }),
  salary: () =>
    queryOptions({
      queryKey: ["career", "salary"],
      queryFn: () => services.career.salaryBenchmarks(),
    }),
  cvDistribution: () =>
    queryOptions({ queryKey: ["career", "cv"], queryFn: () => services.career.cvDistribution() }),
  rejections: () =>
    queryOptions({
      queryKey: ["career", "rejections"],
      queryFn: () => services.career.rejections(),
    }),
  passport: () =>
    queryOptions({ queryKey: ["career", "passport"], queryFn: () => services.career.passport() }),
  interviewQuestions: () =>
    queryOptions({
      queryKey: ["career", "questions"],
      queryFn: () => services.career.interviewQuestions(),
    }),
  weeklyActivity: () =>
    queryOptions({
      queryKey: ["career", "weekly"],
      queryFn: () => services.career.weeklyActivity(),
    }),
  safetyReports: () =>
    queryOptions({ queryKey: ["safety", "reports"], queryFn: () => services.safety.reports() }),
  scamAlerts: () =>
    queryOptions({ queryKey: ["safety", "alerts"], queryFn: () => services.safety.alerts() }),
  notifications: () =>
    queryOptions({ queryKey: ["notifications"], queryFn: () => services.notifications.list() }),
  candidates: () =>
    queryOptions({ queryKey: ["recruitment"], queryFn: () => services.recruitment.candidates() }),
  adminMetrics: () =>
    queryOptions({ queryKey: ["admin", "metrics"], queryFn: () => services.admin.metrics() }),
  adminDataset: (section: string) =>
    queryOptions({
      queryKey: ["admin", "dataset", section],
      queryFn: () => services.admin.dataset(section),
    }),
  adminGrowth: () =>
    queryOptions({ queryKey: ["admin", "growth"], queryFn: () => services.admin.growthSeries() }),
  adminComnexa: () =>
    queryOptions({
      queryKey: ["admin", "comnexa"],
      queryFn: () => services.admin.getComnexaSettings(),
    }),
  account: () => queryOptions({ queryKey: ["account", "settings"], queryFn: () => services.account.settings() }),
  tickets: () => queryOptions({ queryKey: ["account", "tickets"], queryFn: () => services.account.tickets() }),
  agentUsage: () => queryOptions({ queryKey: ["agent-usage"], queryFn: () => services.account.agentUsage() }),
  payoutMethod: () => queryOptions({ queryKey: ["wallet", "method"], queryFn: () => services.wallet.payoutMethod() }),
  assessmentQuestions: (id: string) =>
    queryOptions({ queryKey: ["assessment-questions", id], queryFn: () => services.career.assessmentQuestions(id) }),
  interviewPractice: () =>
    queryOptions({ queryKey: ["career", "practice"], queryFn: () => services.career.interviewPractice() }),
  opportunityInterests: (id: string) =>
    queryOptions({ queryKey: ["opportunities", "interests", id], queryFn: () => services.opportunities.interests(id) }),
  candidateResume: (id: string) =>
    queryOptions({ queryKey: ["recruitment", "resume", id], queryFn: () => services.recruitment.resume(id) }),
  recruiterInterviews: () =>
    queryOptions({ queryKey: ["recruitment", "interviews"], queryFn: () => services.recruitment.interviews() }),
  employerCompany: () => queryOptions({ queryKey: ["employer", "company"], queryFn: () => services.employer.company() }),
  employerJobs: () => queryOptions({ queryKey: ["employer", "jobs"], queryFn: () => services.employer.jobs() }),
  consultancyProfile: () =>
    queryOptions({ queryKey: ["consultancy", "profile"], queryFn: () => services.consultancy.profile() }),
  requirements: () =>
    queryOptions({ queryKey: ["consultancy", "requirements"], queryFn: () => services.consultancy.requirements() }),
  recruiterNotes: () =>
    queryOptions({ queryKey: ["consultancy", "notes"], queryFn: () => services.consultancy.notes() }),
  agent: () => queryOptions({ queryKey: ["agent"], queryFn: () => services.agent.history() }),
};
