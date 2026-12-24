/**
 * Proposed REST endpoints, relative to VITE_API_BASE_URL.
 * These are suggestions for the backend team, not a finalized API.
 */
export const endpoints = {
  jobs: {
    list: "/jobs",
    detail: (id: string) => `/jobs/${id}`,
    apply: (id: string) => `/jobs/${id}/applications`,
    saved: "/me/saved-jobs",
  },
  companies: { list: "/companies", detail: (id: string) => `/companies/${id}` },
  applications: { list: "/me/applications" },
  interviews: { list: "/me/interviews" },
  gigs: {
    list: "/gigs",
    detail: (id: string) => `/gigs/${id}`,
    accept: (id: string) => `/gigs/${id}/accept`,
  },
  tasks: {
    mine: "/me/tasks",
    detail: (id: string) => `/me/tasks/${id}`,
    submit: (id: string) => `/me/tasks/${id}/submission`,
  },
  publisher: {
    tasks: "/publisher/tasks",
    submissions: "/publisher/submissions",
    review: (id: string) => `/publisher/submissions/${id}/review`,
  },
  opportunities: {
    list: "/opportunities",
    detail: (id: string) => `/opportunities/${id}`,
    interest: (id: string) => `/opportunities/${id}/interest`,
  },
  community: {
    posts: "/community/posts",
    like: (id: string) => `/community/posts/${id}/like`,
    follow: (id: string) => `/community/posts/${id}/follow`,
    comments: (id: string) => `/community/posts/${id}/comments`,
    report: (id: string) => `/community/posts/${id}/report`,
  },
  wallet: {
    summary: "/me/wallet",
    transactions: "/me/wallet/transactions",
    payouts: "/me/wallet/payouts",
    earnings: "/me/wallet/earnings",
  },
  subscription: {
    current: "/me/subscription",
    invoices: "/me/invoices",
    checkout: "/subscriptions/checkout",
    playConfirm: "/subscriptions/play/confirm",
    cancel: "/subscriptions/cancel",
    plans: "/plans",
  },
  career: {
    assessments: "/me/assessments",
    diagnosis: "/me/career-diagnosis",
    salary: "/salary-benchmarks",
    cvDistribution: "/me/cv-distribution",
    rejections: "/me/rejections",
    passport: "/me/passport",
    interviewQuestions: "/interview-questions",
    weeklyActivity: "/me/activity/weekly",
  },
  safety: { reports: "/me/safety-reports", alerts: "/safety-alerts" },
  notifications: {
    list: "/me/notifications",
    read: (id: string) => `/me/notifications/${id}/read`,
    readAll: "/me/notifications/read-all",
  },
  recruitment: {
    candidates: "/recruitment/candidates",
    stage: (id: string) => `/recruitment/candidates/${id}/stage`,
  },
  admin: {
    metrics: "/admin/metrics",
    dataset: (section: string) => `/admin/${section}`,
    growth: "/admin/analytics/growth",
    comnexa: "/admin/integrations/comnexa",
  },
  agent: { history: "/me/agent/messages" },
  auth: { sendOtp: "/auth/otp/send", verifyOtp: "/auth/otp/verify", google: "/auth/google" },
} as const;
