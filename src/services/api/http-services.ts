/**
 * Real API services. Each module implements the contract in `contracts.ts` and maps
 * backend payloads onto the existing frontend types.
 */
import type {
  AccountSettings,
  AgentUsage,
  AssessmentQuestion,
  AssessmentResult,
  CandidateResume,
  ConsultancyProfile,
  EmployerCompany,
  EmployerJob,
  InterviewPractice,
  OpportunityInterestItem,
  PayoutMethod,
  RecruiterNote,
  Requirement,
  SupportTicket,
  AdminDataset,
  AdminMetric,
  AgentMessage,
  Application,
  Assessment,
  CandidateProfile,
  CareerPassport,
  CommunityPost,
  Company,
  CvDistributionItem,
  DiagnosisFactor,
  Gig,
  Interview,
  InterviewQuestion,
  Invoice,
  Job,
  NotificationItem,
  Opportunity,
  Payout,
  PlanId,
  PublisherTask,
  Rejection,
  SafetyReport,
  SalaryBenchmark,
  ScamAlert,
  SeriesPoint,
  Submission,
  Subscription,
  Transaction,
  WalletSummary,
  WorkerTask,
} from "@/types";
import type { AuthSession } from "./session";
import { sessionStore } from "./session";
import type { ComnexaSettings, Services } from "./contracts";
import { endpoints } from "./endpoints";
import { http } from "./http-client";

/** Public pages also read personal lists; visitors simply have none. */
const personal = <T>(path: string): Promise<T[]> =>
  sessionStore.getAccessToken() ? http.get<T[]>(path) : Promise.resolve([]);

const jobs: Services["jobs"] = {
  list: () => http.get<Job[]>(endpoints.jobs.list),
  get: (id) => http.get<Job | null>(endpoints.jobs.detail(id)),
  listCompanies: () => http.get<Company[]>(endpoints.companies.list),
  getCompany: (id) => http.get<Company | null>(endpoints.companies.detail(id)),
  listApplications: () => personal<Application>(endpoints.applications.list),
  listInterviews: () => personal<Interview>(endpoints.interviews.list),
  listSavedIds: () => personal<string>(endpoints.jobs.saved),
  toggleSaved: (jobId) => http.post<string[]>(endpoints.jobs.saved, { jobId }),
  apply: (jobId, coverNote = "") => http.post<Application>(endpoints.jobs.apply(jobId), { coverNote }),
  withdraw: (id) => http.post(endpoints.applications.withdraw(id)),
};

const persist = async (session: AuthSession) => {
  sessionStore.set(session);
  return session;
};

export const httpServices: Services = {
  jobs,
  gigs: {
    list: () => http.get<Gig[]>(endpoints.gigs.list),
    get: (id) => http.get<Gig | null>(endpoints.gigs.detail(id)),
    listMyTasks: () => personal<WorkerTask>(endpoints.tasks.mine),
    getMyTask: (id) => http.get<WorkerTask | null>(endpoints.tasks.detail(id)),
    acceptGig: (gigId) => http.post<WorkerTask>(endpoints.gigs.accept(gigId)),
    submitTask: ({ taskId, note, files }) =>
      http.post<WorkerTask>(endpoints.tasks.submit(taskId), { note, files }),
    disputeTask: ({ taskId, reason }) => http.post<WorkerTask>(endpoints.tasks.dispute(taskId), { reason }),
  },
  publisher: {
    listTasks: () => http.get<PublisherTask[]>(endpoints.publisher.tasks),
    createTask: (draft) => http.post<PublisherTask>(endpoints.publisher.tasks, draft),
    listSubmissions: () => http.get<Submission[]>(endpoints.publisher.submissions),
    reviewSubmission: ({ id, decision, feedback }) =>
      http.post<Submission>(endpoints.publisher.review(id), { decision, feedback }),
  },
  opportunities: {
    list: () => http.get<Opportunity[]>(endpoints.opportunities.list),
    get: (id) => http.get<Opportunity | null>(endpoints.opportunities.detail(id)),
    share: (draft) => http.post<Opportunity>(endpoints.opportunities.list, draft),
    expressInterest: (id) => http.post<Opportunity>(endpoints.opportunities.interest(id)),
    interests: (id) => http.get<OpportunityInterestItem[]>(endpoints.opportunities.interests(id)),
    setInterestStatus: ({ id, interestId, status }) =>
      http.patch<OpportunityInterestItem[]>(endpoints.opportunities.interestStatus(id, interestId), { status }),
  },
  community: {
    listPosts: () => http.get<CommunityPost[]>(endpoints.community.posts),
    createPost: (input) => http.post<CommunityPost>(endpoints.community.posts, input),
    toggleLike: (postId) => http.post<CommunityPost>(endpoints.community.like(postId)),
    toggleFollow: (postId) => http.post<CommunityPost>(endpoints.community.follow(postId)),
    addComment: ({ postId, body }) =>
      http.post<CommunityPost>(endpoints.community.comments(postId), { body }),
    report: (postId) => http.post<CommunityPost>(endpoints.community.report(postId)),
    deletePost: (postId) => http.delete(endpoints.community.post(postId)),
  },
  wallet: {
    summary: () => http.get<WalletSummary>(endpoints.wallet.summary),
    transactions: () => http.get<Transaction[]>(endpoints.wallet.transactions),
    payouts: () => http.get<Payout[]>(endpoints.wallet.payouts),
    earningsSeries: () => http.get<SeriesPoint[]>(endpoints.wallet.earnings),
    requestWithdrawal: (input) => http.post<Payout>(endpoints.wallet.payouts, input),
    payoutMethod: () => http.get<PayoutMethod | null>(endpoints.wallet.method),
    savePayoutMethod: (input) => http.put<PayoutMethod>(endpoints.wallet.method, input),
  },
  subscription: {
    current: () => http.get<Subscription>(endpoints.subscription.current),
    invoices: () => http.get<Invoice[]>(endpoints.subscription.invoices),
    checkout: async () => {
      throw new Error(
        "Paid memberships are purchased in the NearKaam Android app with Google Play Billing.",
      );
    },
    confirmPlayPurchase: (input) =>
      http.post<Subscription>(endpoints.subscription.playConfirm, input),
    cancel: () => http.post<Subscription>(endpoints.subscription.cancel),
  },
  career: {
    assessments: () => http.get<Assessment[]>(endpoints.career.assessments),
    diagnosis: () => http.get<DiagnosisFactor[]>(endpoints.career.diagnosis),
    salaryBenchmarks: () => http.get<SalaryBenchmark[]>(endpoints.career.salary),
    cvDistribution: () => http.get<CvDistributionItem[]>(endpoints.career.cvDistribution),
    rejections: () => http.get<Rejection[]>(endpoints.career.rejections),
    passport: () => http.get<CareerPassport>(endpoints.career.passport),
    interviewQuestions: () => http.get<InterviewQuestion[]>(endpoints.career.interviewQuestions),
    weeklyActivity: () => http.get<SeriesPoint[]>(endpoints.career.weeklyActivity),
    assessmentQuestions: (id) => http.get<AssessmentQuestion[]>(endpoints.career.assessmentQuestions(id)),
    submitAssessment: ({ id, answers }) => http.post<AssessmentResult>(endpoints.career.assessmentSubmit(id), { answers }),
    savePassport: (input) => http.put<CareerPassport>(endpoints.career.passport, input),
    interviewPractice: () => http.get<InterviewPractice[]>(endpoints.career.interviewPractice),
    saveInterviewPractice: (input) => http.post<InterviewPractice>(endpoints.career.interviewPractice, input),
  },
  safety: {
    reports: () => http.get<SafetyReport[]>(endpoints.safety.reports),
    alerts: () => http.get<ScamAlert[]>(endpoints.safety.alerts),
    submitReport: (input) => http.post<SafetyReport>(endpoints.safety.reports, input),
  },
  notifications: {
    list: () => http.get<NotificationItem[]>(endpoints.notifications.list),
    markRead: (id) => http.post<NotificationItem[]>(endpoints.notifications.read(id)),
    markAllRead: () => http.post<NotificationItem[]>(endpoints.notifications.readAll),
  },
  recruitment: {
    candidates: () => http.get<CandidateProfile[]>(endpoints.recruitment.candidates),
    setStage: ({ id, stage, feedback = "" }) =>
      http.patch<CandidateProfile>(endpoints.recruitment.stage(id), { stage, feedback }),
    resume: (id) => http.get<CandidateResume>(endpoints.recruitment.resume(id)),
    interviews: () => http.get<Interview[]>(endpoints.recruitment.interviews),
    scheduleInterview: (input) => http.post<Interview>(endpoints.recruitment.interviews, input),
    updateInterview: ({ id, ...input }) => http.patch<Interview>(endpoints.recruitment.interview(id), input),
  },
  admin: {
    metrics: () => http.get<AdminMetric[]>(endpoints.admin.metrics),
    dataset: (section) => http.get<AdminDataset | null>(endpoints.admin.dataset(section)),
    growthSeries: () => http.get<SeriesPoint[]>(endpoints.admin.growth),
    act: ({ section, id, action, note = "" }) => http.post(endpoints.admin.act(section, id), { action, note }),
    getComnexaSettings: () => http.get<ComnexaSettings>(endpoints.admin.comnexa),
    updateComnexaSettings: (input) => http.put<ComnexaSettings>(endpoints.admin.comnexa, input),
  },
  agent: {
    history: () => http.get<AgentMessage[]>(endpoints.agent.history),
    send: (text) => http.post<AgentMessage[]>(endpoints.agent.history, { text }),
    clear: () => http.delete<AgentMessage[]>(endpoints.agent.history),
  },
  auth: {
    sendOtp: async (input) => {
      const result = await http.post<{
        ok: true;
        phone: string;
        skipOtp?: boolean;
        accessToken?: string;
        refreshToken?: string;
        user?: AuthSession["user"];
      }>(endpoints.auth.sendOtp, input);
      if (result.skipOtp && result.accessToken && result.refreshToken && result.user) {
        await persist({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          user: result.user,
        });
      }
      return result;
    },
    verifyOtp: async (input) =>
      persist(await http.post<AuthSession>(endpoints.auth.verifyOtp, input)),
    setRole: async (role) => {
      const user = await http.post<AuthSession["user"]>(endpoints.auth.role, { role });
      sessionStore.setUser(user);
      return user;
    },
    logout: async () => {
      try {
        await http.post(endpoints.auth.logout);
      } finally {
        sessionStore.clear();
      }
    },
  },
  account: {
    settings: () => http.get<AccountSettings>(endpoints.account.settings),
    updateSettings: async (input) => {
      const saved = await http.patch<AccountSettings>(endpoints.account.settings, input);
      const user = sessionStore.getUser();
      if (user && (user.name !== saved.name || user.email !== saved.email)) {
        sessionStore.setUser({ ...user, name: saved.name, email: saved.email });
      }
      return saved;
    },
    completeOnboarding: async (input) => {
      await http.post(endpoints.account.onboarding, input);
      const user = sessionStore.getUser();
      if (user) sessionStore.setUser({ ...user, name: input.fullName.trim() });
    },
    deleteAccount: async () => {
      await http.delete(endpoints.account.remove);
      sessionStore.clear();
    },
    tickets: () => http.get<SupportTicket[]>(endpoints.account.tickets),
    createTicket: (input) => http.post<SupportTicket>(endpoints.account.tickets, input),
    agentUsage: () => http.get<AgentUsage>(endpoints.account.agentUsage),
    claimAdReward: () => http.post<AgentUsage>(endpoints.account.agentReward),
    reportAgentReply: (input) => http.post(endpoints.account.agentReport, input),
  },
  employer: {
    company: () => http.get<EmployerCompany | null>(endpoints.employer.company),
    saveCompany: (input) => http.put<EmployerCompany>(endpoints.employer.company, input),
    jobs: () => http.get<EmployerJob[]>(endpoints.employer.jobs),
    createJob: (input) => http.post<EmployerJob>(endpoints.employer.jobs, input),
    setJobOpen: ({ id, open }) => http.post<EmployerJob>(endpoints.employer.jobStatus(id), { open }),
  },
  consultancy: {
    profile: () => http.get<ConsultancyProfile | null>(endpoints.consultancy.profile),
    saveProfile: (input) => http.put<ConsultancyProfile>(endpoints.consultancy.profile, input),
    requirements: () => http.get<Requirement[]>(endpoints.consultancy.requirements),
    addRequirement: (input) => http.post<Requirement>(endpoints.consultancy.requirements, input),
    setRequirementStatus: ({ id, status }) => http.patch<Requirement>(endpoints.consultancy.requirement(id), { status }),
    notes: () => http.get<RecruiterNote[]>(endpoints.consultancy.notes),
    addNote: (input) => http.post<RecruiterNote>(endpoints.consultancy.notes, input),
  },
};
