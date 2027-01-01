import {
  BackendNotConnectedError,
  type ComnexaSettings,
  type Services,
} from "@/services/api/contracts";
import { sessionStore, type AuthSession } from "@/services/api/session";
import type { CommunityPost } from "@/types";
import { initialsOf } from "@/utils/format";
import { isPlayReviewPhone, normalizeLoginPhone } from "@/utils/review-login";
import { adminMetrics, growthSeries } from "./admin-data";
import { db, DEMO_USER } from "./db";
import { addDays, nextId, respond } from "./helpers";
import { extras, workspace } from "./workspace";

const notConnected = (action: string): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new BackendNotConnectedError(action)), 400));

const PREVIEW_OTP = "123456";
const COMNEXA_KEY = "nearkaam.comnexa";
const OTP_KEY = "nearkaam.otp";

interface PreviewOtp {
  phone: string;
  intent: "login" | "signup";
  name?: string;
}

function readPreviewOtp(): PreviewOtp | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.sessionStorage.getItem(OTP_KEY) ?? "null") as PreviewOtp | null;
  } catch {
    return null;
  }
}

function readComnexaSettings(): ComnexaSettings {
  const fallback: ComnexaSettings = {
    enabled: true,
    channel: "sms",
    baseUrl: "https://comnexaapi.com/api/v1",
    apiKeySet: false,
    apiKeyHint: "",
  };
  if (typeof window === "undefined") return fallback;
  try {
    return {
      ...fallback,
      ...(JSON.parse(
        window.localStorage.getItem(COMNEXA_KEY) ?? "null",
      ) as Partial<ComnexaSettings> | null),
    };
  } catch {
    return fallback;
  }
}

function previewSession(phone: string, name: string): AuthSession {
  return {
    accessToken: "preview-access",
    refreshToken: "preview-refresh",
    user: {
      id: `preview-${phone}`,
      name,
      email: "",
      phone,
      role: "candidate",
      roles: ["candidate"],
      emailVerified: false,
      phoneVerified: true,
      planId: "free",
      status: "ACTIVE",
    },
  };
}

const find = <T extends { id: string }>(items: T[], id: string): T => {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error("Record not found in demo data.");
  return item;
};

const updatePost = (
  postId: string,
  change: (post: CommunityPost) => void,
): Promise<CommunityPost> => {
  const post = find(db.communityPosts, postId);
  change(post);
  return respond(post);
};

const AGENT_REPLIES: [RegExp, string, boolean][] = [
  [
    /resume|cv/i,
    "Three quick wins for your resume: lead with a two-line summary, add numbers to your internship work (for example invoices handled per week), and list Tally and Excel in a skills row near the top.",
    false,
  ],
  [
    /cover/i,
    "Here is a starting line for a cover letter: “As a B.Com graduate with hands-on accounts payable experience, I'm keen to bring accuracy and ownership to your finance team.” Tell me the role and I'll shape the rest.",
    false,
  ],
  [
    /interview/i,
    "Let's prepare. Start with “Tell me about yourself” — keep it under two minutes: education, one strength with an example, and why this role. Open the Interview Simulator to practise with a timer.",
    false,
  ],
  [
    /job|match|recommend|apply/i,
    "Based on your profile, these roles look like a good fit. Open any of them to see why they match.",
    true,
  ],
];

export const mockServices: Services = {
  ...workspace,
  jobs: {
    withdraw: extras.withdraw,
    list: () => respond(db.jobs),
    get: (id) => respond(db.jobs.find((j) => j.id === id) ?? null),
    listCompanies: () => respond(db.companies),
    getCompany: (id) => respond(db.companies.find((c) => c.id === id) ?? null),
    listApplications: () => respond(db.applications),
    listInterviews: () => respond(db.interviews),
    listSavedIds: () => respond(db.savedJobIds),
    toggleSaved: (jobId) => {
      db.savedJobIds = db.savedJobIds.includes(jobId)
        ? db.savedJobIds.filter((id) => id !== jobId)
        : [...db.savedJobIds, jobId];
      return respond(db.savedJobIds);
    },
    apply: (jobId) => {
      const job = find(db.jobs, jobId);
      const existing = db.applications.find((a) => a.jobId === jobId);
      if (existing) return respond(existing);
      const application = {
        id: nextId("app"),
        jobId,
        jobTitle: job.title,
        company: job.company,
        city: job.city,
        status: "Applied" as const,
        appliedOn: addDays(0),
        updatedOn: addDays(0),
        candidate: DEMO_USER.name,
      };
      db.applications.unshift(application);
      return respond(application);
    },
  },
  gigs: {
    disputeTask: extras.disputeTask,
    list: () => respond(db.gigs),
    get: (id) => respond(db.gigs.find((g) => g.id === id) ?? null),
    listMyTasks: () => respond(db.workerTasks),
    getMyTask: (id) => respond(db.workerTasks.find((t) => t.id === id) ?? null),
    acceptGig: (gigId) => {
      const gig = find(db.gigs, gigId);
      const existing = db.workerTasks.find((t) => t.gigId === gigId && t.status === "Active");
      if (existing) return respond(existing);
      const task = {
        id: nextId("task"),
        gigId,
        title: gig.title,
        publisher: gig.publisher,
        pay: gig.pay,
        deadline: gig.deadline,
        status: "Active" as const,
        feedback: null,
      };
      db.workerTasks.unshift(task);
      return respond(task);
    },
    submitTask: ({ taskId }) => {
      const task = find(db.workerTasks, taskId);
      task.status = "Submitted";
      return respond(task);
    },
  },
  publisher: {
    listTasks: () => respond(db.publisherTasks),
    createTask: (draft) => {
      const task = {
        id: nextId("pt"),
        title: draft.title,
        category: draft.category,
        budget: draft.budget,
        spent: 0,
        workersNeeded: draft.workersNeeded,
        workersAssigned: 0,
        deadline: draft.deadline,
        status: "Active" as const,
      };
      db.publisherTasks.unshift(task);
      return respond(task);
    },
    listSubmissions: () => respond(db.submissions),
    reviewSubmission: ({ id, decision, feedback }) => {
      const submission = find(db.submissions, id);
      submission.status = decision;
      submission.feedback = feedback === "" ? null : feedback;
      return respond(submission);
    },
  },
  opportunities: {
    interests: extras.interests,
    setInterestStatus: extras.setInterestStatus,
    list: () => respond(db.opportunities),
    get: (id) => respond(db.opportunities.find((o) => o.id === id) ?? null),
    share: (draft) => {
      const opportunity = {
        ...draft,
        id: nextId("opp"),
        sharedBy: DEMO_USER.name,
        verified: false,
        employerAuthorized: false,
        postedOn: addDays(0),
        status: "Under review" as const,
        interested: 0,
        myInterest: null,
        mine: true,
      };
      db.opportunities.unshift(opportunity);
      return respond(opportunity);
    },
    expressInterest: (id) => {
      const opportunity = find(db.opportunities, id);
      if (!opportunity.myInterest) {
        opportunity.myInterest = "Interest sent";
        opportunity.interested += 1;
      }
      return respond(opportunity);
    },
  },
  community: {
    deletePost: extras.deletePost,
    listPosts: () => respond(db.communityPosts),
    createPost: ({ category, body }) => {
      const post: CommunityPost = {
        id: nextId("post"),
        author: DEMO_USER.name,
        authorInitials: initialsOf(DEMO_USER.name),
        authorHeadline: DEMO_USER.headline,
        city: DEMO_USER.city,
        category,
        body,
        likes: 0,
        liked: false,
        following: false,
        reported: false,
        moderation: "Published",
        comments: [],
        mine: true,
        date: addDays(0),
      };
      db.communityPosts.unshift(post);
      return respond(post);
    },
    toggleLike: (postId) =>
      updatePost(postId, (p) => {
        p.liked = !p.liked;
        p.likes += p.liked ? 1 : -1;
      }),
    toggleFollow: (postId) => {
      const author = find(db.communityPosts, postId).author;
      const following = !find(db.communityPosts, postId).following;
      db.communityPosts.forEach((p) => {
        if (p.author === author) p.following = following;
      });
      return respond(find(db.communityPosts, postId));
    },
    addComment: ({ postId, body }) =>
      updatePost(postId, (p) => {
        p.comments.push({ id: nextId("cm"), author: DEMO_USER.name, body, date: addDays(0) });
      }),
    report: (postId) =>
      updatePost(postId, (p) => {
        p.reported = true;
        p.moderation = "Under review";
      }),
  },
  wallet: {
    payoutMethod: extras.payoutMethod,
    savePayoutMethod: extras.savePayoutMethod,
    summary: () => respond(db.wallet),
    transactions: () => respond(db.transactions),
    payouts: () => respond(db.payouts),
    earningsSeries: () => respond(db.earningsSeries),
    requestWithdrawal: ({ amount, method }) => {
      if (amount > db.wallet.available)
        return Promise.reject(new Error("Amount is more than the available balance."));
      db.wallet.available -= amount;
      const payout = {
        id: nextId("pay"),
        amount,
        requestedOn: addDays(0),
        method,
        status: "Requested" as const,
      };
      db.payouts.unshift(payout);
      return respond(payout);
    },
  },
  subscription: {
    current: () => respond(db.subscription),
    invoices: () => respond(db.invoices),
    checkout: () => notConnected("Payment"),
    confirmPlayPurchase: () => notConnected("Google Play purchase verification"),
    cancel: () => {
      db.subscription = { ...db.subscription, planId: "free", expiresOn: null, autoRenew: false };
      return respond(db.subscription);
    },
  },
  career: {
    assessmentQuestions: extras.assessmentQuestions,
    submitAssessment: extras.submitAssessment,
    savePassport: extras.savePassport,
    interviewPractice: extras.interviewPractice,
    saveInterviewPractice: extras.saveInterviewPractice,
    assessments: () => respond(db.assessments),
    diagnosis: () => respond(db.diagnosis),
    salaryBenchmarks: () => respond(db.salaryBenchmarks),
    cvDistribution: () => respond(db.cvDistribution),
    rejections: () => respond(db.rejections),
    passport: () => respond(db.passport),
    interviewQuestions: () => respond(db.interviewQuestions),
    weeklyActivity: () =>
      respond(
        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({
          label,
          value: 1 + ((i * 3) % 5),
          secondary: (i * 2) % 4,
        })),
      ),
  },
  safety: {
    reports: () => respond(db.safetyReports),
    alerts: () => respond(db.scamAlerts),
    submitReport: ({ type, subject }) => {
      const report = {
        id: nextId("rep"),
        type,
        subject,
        date: addDays(0),
        status: "Submitted" as const,
      };
      db.safetyReports.unshift(report);
      return respond(report);
    },
  },
  notifications: {
    list: () => respond(db.notifications),
    markRead: (id) => {
      find(db.notifications, id).read = true;
      return respond(db.notifications);
    },
    markAllRead: () => {
      db.notifications.forEach((n) => {
        n.read = true;
      });
      return respond(db.notifications);
    },
  },
  recruitment: {
    resume: extras.resume,
    interviews: extras.interviews,
    scheduleInterview: extras.scheduleInterview,
    updateInterview: extras.updateInterview,
    candidates: () => respond(db.candidates),
    setStage: ({ id, stage }) => {
      const candidate = find(db.candidates, id);
      candidate.stage = stage;
      return respond(candidate);
    },
  },
  admin: {
    metrics: () => respond(adminMetrics),
    dataset: extras.dataset,
    act: extras.act,
    growthSeries: () => respond(growthSeries),
    getComnexaSettings: () => respond(readComnexaSettings()),
    updateComnexaSettings: (input) => {
      const current = readComnexaSettings();
      const next: ComnexaSettings = {
        enabled: input.enabled ?? current.enabled,
        channel: input.channel ?? current.channel,
        baseUrl: input.baseUrl?.trim() || current.baseUrl,
        apiKeySet: Boolean(input.apiKey?.trim()) || current.apiKeySet,
        apiKeyHint: input.apiKey?.trim()
          ? `****${input.apiKey.trim().slice(-4)}`
          : current.apiKeyHint,
      };
      if (typeof window !== "undefined")
        window.localStorage.setItem(COMNEXA_KEY, JSON.stringify(next));
      return respond(next);
    },
  },
  agent: {
    history: () => respond(db.agentHistory),
    send: (text) => {
      db.agentHistory.push({ id: nextId("m"), from: "user", text });
      const match = AGENT_REPLIES.find(([pattern]) => pattern.test(text));
      const reply =
        match?.[1] ??
        "This is a scripted demo reply. Once the AI service is connected, I'll answer from your real profile, applications and the live job list.";
      const jobIds = match?.[2]
        ? [...db.jobs]
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 3)
            .map((j) => j.id)
        : null;
      db.agentHistory.push({
        id: nextId("m"),
        from: "agent",
        text: reply,
        ...(jobIds ? { jobIds } : {}),
      });
      return new Promise((resolve) =>
        setTimeout(() => resolve(structuredClone(db.agentHistory)), 900),
      );
    },
    clear: () => {
      db.agentHistory.splice(1);
      return respond(db.agentHistory);
    },
  },
  auth: {
    setRole: (role) => {
      const user = sessionStore.getUser();
      if (user) sessionStore.setUser({ ...user, role, roles: Array.from(new Set([...user.roles, role])) });
      return respond({ ok: true });
    },
    logout: () => {
      sessionStore.clear();
      return respond({ ok: true });
    },
    sendOtp: async (input) => {
      const phone = normalizeLoginPhone(input.phone);
      if (isPlayReviewPhone(phone)) {
        const session = previewSession(phone, input.name?.trim() || "Play Reviewer");
        sessionStore.set(session);
        return respond({ ok: true as const, phone, skipOtp: true as const, ...session });
      }
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          OTP_KEY,
          JSON.stringify({ phone, intent: input.intent, name: input.name }),
        );
      }
      return respond({ ok: true as const, phone, previewCode: PREVIEW_OTP });
    },
    verifyOtp: async (input) => {
      const pending = readPreviewOtp();
      if (!pending || pending.phone !== input.phone || pending.intent !== input.intent) {
        throw new Error("Request a new OTP for this mobile number.");
      }
      if (input.code !== PREVIEW_OTP) throw new Error("Invalid OTP. Use 123456 in this preview.");
      const session = previewSession(
        input.phone,
        input.name?.trim() || pending.name?.trim() || DEMO_USER.name,
      );
      sessionStore.set(session);
      if (typeof window !== "undefined") window.sessionStorage.removeItem(OTP_KEY);
      return respond(session);
    },
  },
};
