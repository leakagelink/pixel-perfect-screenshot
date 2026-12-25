/**
 * Real API services. Each module implements the contract in `contracts.ts` and maps
 * backend payloads onto the existing frontend types.
 */
import type {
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

const jobs: Services["jobs"] = {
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

const persist = async (session: AuthSession) => {
  sessionStore.set(session);
  return session;
};

export const httpServices: Partial<Services> = {
  jobs,
  gigs: {
    list: () => http.get<Gig[]>(endpoints.gigs.list),
    get: (id) => http.get<Gig | null>(endpoints.gigs.detail(id)),
    listMyTasks: () => http.get<WorkerTask[]>(endpoints.tasks.mine),
    getMyTask: (id) => http.get<WorkerTask | null>(endpoints.tasks.detail(id)),
    acceptGig: (gigId) => http.post<WorkerTask>(endpoints.gigs.accept(gigId)),
    submitTask: ({ taskId, note, files }) =>
      http.post<WorkerTask>(endpoints.tasks.submit(taskId), { note, files }),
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
  },
  community: {
    listPosts: () => http.get<CommunityPost[]>(endpoints.community.posts),
    createPost: (input) => http.post<CommunityPost>(endpoints.community.posts, input),
    toggleLike: (postId) => http.post<CommunityPost>(endpoints.community.like(postId)),
    toggleFollow: (postId) => http.post<CommunityPost>(endpoints.community.follow(postId)),
    addComment: ({ postId, body }) =>
      http.post<CommunityPost>(endpoints.community.comments(postId), { body }),
    report: (postId) => http.post<CommunityPost>(endpoints.community.report(postId)),
  },
  wallet: {
    summary: () => http.get<WalletSummary>(endpoints.wallet.summary),
    transactions: () => http.get<Transaction[]>(endpoints.wallet.transactions),
    payouts: () => http.get<Payout[]>(endpoints.wallet.payouts),
    earningsSeries: () => http.get<SeriesPoint[]>(endpoints.wallet.earnings),
    requestWithdrawal: (input) => http.post<Payout>(endpoints.wallet.payouts, input),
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
    setStage: ({ id, stage }) =>
      http.patch<CandidateProfile>(endpoints.recruitment.stage(id), { stage }),
  },
  admin: {
    metrics: () => http.get<AdminMetric[]>(endpoints.admin.metrics),
    dataset: (section) => http.get<AdminDataset | null>(endpoints.admin.dataset(section)),
    growthSeries: () => http.get<SeriesPoint[]>(endpoints.admin.growth),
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
    signInWithGoogle: async () => {
      throw new Error("Google sign-in needs a Google ID token from the configured Google client.");
    },
  },
};
