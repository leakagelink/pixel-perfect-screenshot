/**
 * Service contracts — the only surface the UI depends on.
 * `src/services/mock` implements them with demo data; the real backend should implement the same
 * interfaces over HTTP (see `http-services.ts` for the reference implementation of `jobs`).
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
  OpportunityDraft,
  Payout,
  PlanId,
  PostCategory,
  PublisherTask,
  Rejection,
  SafetyReport,
  SalaryBenchmark,
  ScamAlert,
  SeriesPoint,
  Submission,
  Subscription,
  TaskDraft,
  Transaction,
  WalletSummary,
  WorkerTask,
} from "@/types";

/** Thrown by actions that cannot work until the real backend exists. */
export class BackendNotConnectedError extends Error {
  constructor(public readonly action: string) {
    super(`${action} needs the backend, which is not connected in this frontend preview.`);
    this.name = "BackendNotConnectedError";
  }
}

export interface JobsService {
  list(): Promise<Job[]>;
  get(id: string): Promise<Job | null>;
  listCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<Company | null>;
  listApplications(): Promise<Application[]>;
  listInterviews(): Promise<Interview[]>;
  listSavedIds(): Promise<string[]>;
  toggleSaved(jobId: string): Promise<string[]>;
  /** Records the application in the preview pipeline. */
  apply(jobId: string): Promise<Application>;
}

export interface GigsService {
  list(): Promise<Gig[]>;
  get(id: string): Promise<Gig | null>;
  listMyTasks(): Promise<WorkerTask[]>;
  getMyTask(id: string): Promise<WorkerTask | null>;
  acceptGig(gigId: string): Promise<WorkerTask>;
  submitTask(input: { taskId: string; note: string; files: string[] }): Promise<WorkerTask>;
}

export interface PublisherService {
  listTasks(): Promise<PublisherTask[]>;
  createTask(draft: TaskDraft): Promise<PublisherTask>;
  listSubmissions(): Promise<Submission[]>;
  reviewSubmission(input: {
    id: string;
    decision: "Approved" | "Rejected" | "Disputed";
    feedback: string;
  }): Promise<Submission>;
}

export interface OpportunityService {
  list(): Promise<Opportunity[]>;
  get(id: string): Promise<Opportunity | null>;
  share(draft: OpportunityDraft): Promise<Opportunity>;
  expressInterest(id: string): Promise<Opportunity>;
}

export interface CommunityService {
  listPosts(): Promise<CommunityPost[]>;
  createPost(input: { category: PostCategory; body: string }): Promise<CommunityPost>;
  toggleLike(postId: string): Promise<CommunityPost>;
  toggleFollow(postId: string): Promise<CommunityPost>;
  addComment(input: { postId: string; body: string }): Promise<CommunityPost>;
  report(postId: string): Promise<CommunityPost>;
}

export interface WalletService {
  summary(): Promise<WalletSummary>;
  transactions(): Promise<Transaction[]>;
  payouts(): Promise<Payout[]>;
  earningsSeries(): Promise<SeriesPoint[]>;
  requestWithdrawal(input: { amount: number; method: string }): Promise<Payout>;
}

export interface PlayPurchaseInput {
  planId: PlanId;
  productId: string;
  purchaseToken: string;
  orderId: string;
}

export interface SubscriptionService {
  current(): Promise<Subscription>;
  invoices(): Promise<Invoice[]>;
  /** Starts a membership purchase. Live checkout uses Google Play Billing. */
  checkout(planId: PlanId): Promise<unknown>;
  /** Activates a membership only after the server verifies the Play purchase. */
  confirmPlayPurchase(input: PlayPurchaseInput): Promise<Subscription>;
  cancel(): Promise<Subscription>;
}

export interface CareerService {
  assessments(): Promise<Assessment[]>;
  diagnosis(): Promise<DiagnosisFactor[]>;
  salaryBenchmarks(): Promise<SalaryBenchmark[]>;
  cvDistribution(): Promise<CvDistributionItem[]>;
  rejections(): Promise<Rejection[]>;
  passport(): Promise<CareerPassport>;
  interviewQuestions(): Promise<InterviewQuestion[]>;
  weeklyActivity(): Promise<SeriesPoint[]>;
}

export interface SafetyService {
  reports(): Promise<SafetyReport[]>;
  alerts(): Promise<ScamAlert[]>;
  submitReport(input: { type: SafetyReport["type"]; subject: string }): Promise<SafetyReport>;
}

export interface NotificationService {
  list(): Promise<NotificationItem[]>;
  markRead(id: string): Promise<NotificationItem[]>;
  markAllRead(): Promise<NotificationItem[]>;
}

export interface RecruitmentService {
  candidates(): Promise<CandidateProfile[]>;
  setStage(input: { id: string; stage: CandidateProfile["stage"] }): Promise<CandidateProfile>;
}

export interface ComnexaSettings {
  enabled: boolean;
  channel: "sms" | "whatsapp" | "voice";
  baseUrl: string;
  apiKeySet: boolean;
  apiKeyHint: string;
}

export interface AdminService {
  metrics(): Promise<AdminMetric[]>;
  dataset(section: string): Promise<AdminDataset | null>;
  growthSeries(): Promise<SeriesPoint[]>;
  getComnexaSettings(): Promise<ComnexaSettings>;
  updateComnexaSettings(input: {
    apiKey?: string;
    channel?: ComnexaSettings["channel"];
    enabled?: boolean;
    baseUrl?: string;
  }): Promise<ComnexaSettings>;
}

export interface AgentService {
  history(): Promise<AgentMessage[]>;
  send(text: string): Promise<AgentMessage[]>;
  clear(): Promise<AgentMessage[]>;
}

export interface AuthService {
  sendOtp(input: {
    phone: string;
    intent: "login" | "signup";
    name?: string;
  }): Promise<{
    ok: true;
    phone: string;
    previewCode?: string;
    skipOtp?: boolean;
    accessToken?: string;
    refreshToken?: string;
    user?: unknown;
  }>;
  verifyOtp(input: {
    phone: string;
    code: string;
    intent: "login" | "signup";
    name?: string;
  }): Promise<unknown>;
  signInWithGoogle(): Promise<unknown>;
}

export interface Services {
  jobs: JobsService;
  gigs: GigsService;
  publisher: PublisherService;
  opportunities: OpportunityService;
  community: CommunityService;
  wallet: WalletService;
  subscription: SubscriptionService;
  career: CareerService;
  safety: SafetyService;
  notifications: NotificationService;
  recruitment: RecruitmentService;
  admin: AdminService;
  agent: AgentService;
  auth: AuthService;
}
