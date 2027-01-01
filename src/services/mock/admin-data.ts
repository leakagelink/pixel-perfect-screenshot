import type { AdminColumn, AdminDataset, AdminMetric, AdminRow } from "@/types";
import { CITIES } from "@/constants/catalog";
import { PLANS } from "@/constants/plans";
import { db, PEOPLE } from "./db";
import { addDays, pick } from "./helpers";

const col = (key: string, label: string, kind: AdminColumn["kind"] = "text"): AdminColumn => ({ key, label, kind });
const rows = (count: number, build: (i: number) => Omit<AdminRow, "id">, prefix: string): AdminRow[] =>
  Array.from({ length: count }, (_, i) => ({ ...build(i), id: `${prefix}-${i + 1}` }) as AdminRow);

const paidPlans = PLANS.filter((p) => p.price > 0);
const planNames = PLANS.map((p) => p.name);

const build = (): Record<string, AdminDataset> => ({
  candidates: {
    section: "candidates", title: "Candidates", description: "Job seeker accounts and their profile status.",
    columns: [col("name", "Name"), col("city", "City"), col("plan", "Plan"), col("status", "Status", "status"), col("joined", "Joined", "date")],
    filterKeys: ["status", "plan", "city"],
    rows: rows(42, (i) => ({ name: pick(PEOPLE, i), city: pick(CITIES, i * 3), plan: pick(planNames, i), status: pick(["Active", "Active", "Pending verification", "Suspended"], i), joined: addDays(-(i * 4 + 1)) }), "c"),
  },
  employers: {
    section: "employers", title: "Employers", description: "Employer accounts and verification state.",
    columns: [col("name", "Company"), col("industry", "Industry"), col("city", "City"), col("jobs", "Active jobs"), col("status", "Verification", "status")],
    filterKeys: ["status", "industry"],
    rows: rows(24, (i) => { const c = pick(db.companies, i); return { name: c.name, industry: c.industry, city: c.city, jobs: c.openRoles + (i % 3), status: c.verified ? "Verified" : pick(["Pending verification", "Documents requested"], i) }; }, "e"),
  },
  consultancies: {
    section: "consultancies", title: "Consultancies", description: "Recruitment partners on the network.",
    columns: [col("name", "Consultancy"), col("city", "City"), col("recruiters", "Recruiters"), col("placements", "Placements"), col("status", "Verification", "status")],
    filterKeys: ["status", "city"],
    rows: rows(16, (i) => ({ name: `${pick(["TalentBridge", "Udaan Staffing", "Prerna HR", "Saarthi Recruiters", "Disha Placements"], i)} (sample ${i + 1})`, city: pick(CITIES, i * 2), recruiters: 3 + (i % 9), placements: 5 + i * 3, status: pick(["Verified", "Verified", "Pending verification"], i) }), "k"),
  },
  jobs: {
    section: "jobs", title: "Jobs", description: "All job postings across employers.",
    columns: [col("title", "Job"), col("company", "Company"), col("city", "City"), col("type", "Type"), col("status", "Status", "status"), col("posted", "Posted", "date")],
    filterKeys: ["status", "type", "city"],
    rows: db.jobs.map((j, i) => ({ id: j.id, title: j.title, company: j.company, city: j.city, type: j.type, status: pick(["Active", "Active", "Under review", "Closed", "Flagged"], i), posted: j.postedOn })),
  },
  applications: {
    section: "applications", title: "Applications", description: "Applications moving through employer pipelines.",
    columns: [col("candidate", "Candidate"), col("job", "Job"), col("company", "Company"), col("status", "Status", "status"), col("applied", "Applied", "date")],
    filterKeys: ["status"],
    rows: rows(48, (i) => { const j = pick(db.jobs, i * 5); return { candidate: pick(PEOPLE, i * 2 + 1), job: j.title, company: j.company, status: pick(["Applied", "Resume Viewed", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"], i), applied: addDays(-(i % 30)) }; }, "a"),
  },
  opportunities: {
    section: "opportunities", title: "Opportunities", description: "Posts on the Opportunity Exchange.",
    columns: [col("title", "Opportunity"), col("kind", "Category"), col("sharedBy", "Shared by"), col("status", "Status", "status"), col("posted", "Posted", "date")],
    filterKeys: ["status", "kind"],
    rows: db.opportunities.map((o) => ({ id: o.id, title: o.title, kind: o.kind, sharedBy: o.sharedBy, status: o.verified ? o.status : "Pending verification", posted: o.postedOn })),
  },
  referrals: {
    section: "referrals", title: "Referrals", description: "Employee referrals and employer decisions.",
    columns: [col("referrer", "Referred by"), col("candidate", "Candidate"), col("company", "Company"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status"],
    rows: rows(22, (i) => ({ referrer: pick(PEOPLE, i + 3), candidate: pick(PEOPLE, i * 2), company: pick(db.companies, i).name, status: pick(["Employer reviewing", "Shortlisted", "Not selected", "Hired"], i), date: addDays(-(i * 2)) }), "r"),
  },
  gigs: {
    section: "gigs", title: "Gigs", description: "Local, digital and student gigs.",
    columns: [col("title", "Gig"), col("publisher", "Publisher"), col("city", "Location"), col("pay", "Pay", "inr"), col("status", "Status", "status")],
    filterKeys: ["status"],
    rows: db.gigs.filter((g) => g.group !== "Microtasks").map((g, i) => ({ id: g.id, title: g.title, publisher: g.publisher, city: g.city, pay: g.pay, status: pick(["Active", "Active", "Under review", "Closed"], i) })),
  },
  microtasks: {
    section: "microtasks", title: "Microtasks", description: "Small online tasks published on the marketplace.",
    columns: [col("title", "Task"), col("publisher", "Publisher"), col("slots", "Slots"), col("pay", "Pay", "inr"), col("status", "Status", "status")],
    filterKeys: ["status"],
    rows: db.gigs.filter((g) => g.group === "Microtasks").map((g, i) => ({ id: g.id, title: g.title, publisher: g.publisher, slots: g.slots, pay: g.pay, status: pick(["Active", "Paused", "Active", "Flagged"], i) })),
  },
  "task-submissions": {
    section: "task-submissions", title: "Task Submissions", description: "Work submitted by gig workers.",
    columns: [col("worker", "Worker"), col("task", "Task"), col("pay", "Pay", "inr"), col("status", "Status", "status"), col("date", "Submitted", "date")],
    filterKeys: ["status"],
    rows: rows(30, (i) => { const s = pick(db.submissions, i); return { worker: pick(PEOPLE, i + 1), task: s.taskTitle, pay: s.pay, status: pick(["Pending", "Approved", "Approved", "Rejected", "Disputed"], i), date: addDays(-(i % 12)) }; }, "ts"),
  },
  wallet: {
    section: "wallet", title: "Wallet", description: "Worker wallet balances.",
    columns: [col("user", "User"), col("available", "Available", "inr"), col("pending", "Pending", "inr"), col("earned", "Total earned", "inr"), col("status", "Status", "status")],
    filterKeys: ["status"],
    rows: rows(26, (i) => ({ user: pick(PEOPLE, i), available: 400 + ((i * 730) % 6000), pending: (i * 210) % 1800, earned: 2500 + i * 940, status: pick(["Active", "Active", "On hold"], i) }), "w"),
  },
  payouts: {
    section: "payouts", title: "Payouts", description: "Withdrawal requests awaiting processing.",
    columns: [col("user", "User"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("requested", "Requested", "date")],
    filterKeys: ["status", "method"],
    rows: rows(28, (i) => ({ user: pick(PEOPLE, i * 2), amount: 500 + ((i * 650) % 4500), method: pick(["Bank account", "UPI"], i), status: pick(["Requested", "Processing", "Paid", "Paid", "Rejected"], i), requested: addDays(-(i % 20)) }), "p"),
  },
  payments: {
    section: "payments", title: "Payments", description: "Membership payments and refunds.",
    columns: [col("user", "User"), col("plan", "Plan"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status", "plan"],
    rows: rows(34, (i) => { const p = pick(paidPlans, i); return { user: pick(PEOPLE, i + 2), plan: p.name, amount: p.price, method: pick(["UPI", "Card", "Net banking"], i), status: pick(["Paid", "Paid", "Paid", "Refunded", "Failed"], i), date: addDays(-(i * 2)) }; }, "pm"),
  },
  "recruiter-outreach": {
    section: "recruiter-outreach", title: "Recruiter Outreach", description: "Outreach done for paid members.",
    columns: [col("candidate", "Candidate"), col("target", "Recruiter / company"), col("channel", "Channel"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status", "channel"],
    rows: rows(24, (i) => ({ candidate: pick(PEOPLE, i), target: pick(db.companies, i * 2).name, channel: pick(["Email", "Phone", "Portal"], i), status: pick(["Queued", "Shared", "Viewed", "Responded"], i), date: addDays(-(i % 14)) }), "ro"),
  },
  community: {
    section: "community", title: "Community", description: "Posts and moderation queue.",
    columns: [col("author", "Author"), col("category", "Category"), col("likes", "Likes"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status", "category"],
    rows: db.communityPosts.map((p, i) => ({ id: p.id, author: p.author, category: p.category, likes: p.likes, status: pick(["Published", "Published", "Under review", "Removed"], i), date: p.date })),
  },
  reports: {
    section: "reports", title: "Reports", description: "Fake job, scam and content reports from users.",
    columns: [col("reporter", "Reported by"), col("type", "Type"), col("subject", "Subject"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status", "type"],
    rows: rows(20, (i) => ({ reporter: pick(PEOPLE, i * 3), type: pick(["Fake job", "Suspicious employer", "Payment demand", "Community post"], i), subject: pick(["Asked for registration fee", "Duplicate listing", "Misleading salary", "Abusive comment"], i), status: pick(["Submitted", "Under review", "Action taken", "Closed"], i), date: addDays(-(i % 15)) }), "rp"),
  },
  support: {
    section: "support", title: "Support", description: "Help requests from users.",
    columns: [col("user", "User"), col("topic", "Topic"), col("priority", "Priority", "status"), col("status", "Status", "status"), col("date", "Opened", "date")],
    filterKeys: ["status", "priority"],
    rows: rows(22, (i) => ({ user: pick(PEOPLE, i + 5), topic: pick(["Payout delay", "Profile verification", "Refund request", "Login issue", "Report an employer"], i), priority: pick(["Low", "Medium", "High"], i), status: pick(["Open", "In progress", "Resolved"], i), date: addDays(-(i % 10)) }), "s"),
  },
  notifications: {
    section: "notifications", title: "Notifications", description: "Announcements sent to users.",
    columns: [col("title", "Title"), col("audience", "Audience"), col("channel", "Channel"), col("status", "Status", "status"), col("date", "Date", "date")],
    filterKeys: ["status", "audience"],
    rows: rows(14, (i) => ({ title: pick(["New jobs in your city", "Complete your profile", "Weekend gigs are live", "Membership expiring soon"], i), audience: pick(["Candidates", "Employers", "Gig workers", "Everyone"], i), channel: pick(["In-app", "Email", "SMS"], i), status: pick(["Sent", "Scheduled", "Draft"], i), date: addDays(i - 6) }), "nt"),
  },
  "admin-team": {
    section: "admin-team", title: "Admin Team", description: "Administrator accounts and their access level (super administrators only).",
    columns: [col("name", "Name"), col("role", "Role"), col("access", "Access areas"), col("status", "Status", "status"), col("lastActive", "Last active", "date")],
    filterKeys: ["status", "role"],
    rows: rows(9, (i) => ({ name: pick(PEOPLE, i * 2 + 1), role: pick(["Administrator", "Support admin", "Finance admin", "Super administrator"], i), access: pick(["Users, Jobs", "Support, Reports", "Payouts, Payments", "Everything"], i), status: pick(["Active", "Active", "Invited"], i), lastActive: addDays(-(i % 5)) }), "at"),
  },
  "audit-log": {
    section: "audit-log", title: "Audit Log", description: "Sensitive actions taken by administrators (super administrators only).",
    columns: [col("admin", "Admin"), col("action", "Action"), col("target", "Target"), col("status", "Result", "status"), col("date", "Date", "date")],
    filterKeys: ["status"],
    rows: rows(30, (i) => ({ admin: pick(PEOPLE, i * 2 + 1), action: pick(["Approved payout", "Suspended account", "Changed plan price", "Verified employer", "Removed post"], i), target: pick(PEOPLE, i + 7), status: pick(["Completed", "Completed", "Reverted"], i), date: addDays(-(i % 18)) }), "au"),
  },
  ai: {
    section: "ai", title: "AI Usage", description: "Career agent messages recorded in this preview.",
    columns: [col("user", "User"), col("provider", "Provider"), col("model", "Model"), col("tokens", "Tokens"), col("date", "Date", "date")],
    filterKeys: ["provider"],
    rows: rows(12, (i) => ({ user: pick(PEOPLE, i), provider: "guide", model: "local", tokens: 80 + i * 11, date: addDays(-(i % 6)) }), "ai"),
  },
  disputes: {
    section: "disputes", title: "Disputes", description: "Gig disputes waiting for a decision.",
    columns: [col("task", "Task"), col("reason", "Reason"), col("status", "Status", "status"), col("date", "Opened", "date")],
    filterKeys: ["status"],
    rows: rows(6, (i) => ({ task: pick(["Store audit photos", "Menu data entry", "Delivery survey"], i), reason: pick(["Proof was incomplete", "Payment not released", "Brief was unclear"], i), status: pick(["Open", "Open", "Closed"], i), date: addDays(-(i % 5)) }), "ds"),
  },
});

export const adminDatasets: Record<string, AdminDataset> = build();

export const adminMetrics: AdminMetric[] = [
  { label: "Total Users", value: 18420, format: "number", change: "+4.2%" },
  { label: "Active Candidates", value: 12980, format: "number", change: "+3.1%" },
  { label: "Employers", value: 1240, format: "number", change: "+1.8%" },
  { label: "Consultancies", value: 186, format: "number", change: "+0.9%" },
  { label: "Verified Companies", value: 912, format: "number", change: "+2.4%" },
  { label: "Active Jobs", value: 3460, format: "number", change: "+5.0%" },
  { label: "Applications", value: 41200, format: "number", change: "+6.3%" },
  { label: "Interviews", value: 5320, format: "number", change: "+2.2%" },
  { label: "Hires", value: 1184, format: "number", change: "+1.4%" },
  { label: "Paid Members", value: 2210, format: "number", change: "+3.7%" },
  { label: "Revenue", value: 1094000, format: "inr", change: "+4.9%" },
  { label: "Gig Transactions", value: 8640, format: "number", change: "+7.1%" },
  { label: "Pending Payouts", value: 236500, format: "inr", change: "-1.2%" },
];

export const growthSeries = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: 9800 + i * 1720, secondary: 520 + i * 140 }));
