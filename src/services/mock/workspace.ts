import type { Services } from "@/services/api/contracts";
import { sessionStore } from "@/services/api/session";
import type {
  AccountSettings,
  AdminAction,
  AdminDataset,
  AgentUsage,
  ConsultancyProfile,
  EmployerCompany,
  EmployerJob,
  Interview,
  InterviewPractice,
  OpportunityInterestItem,
  PayoutMethod,
  RecruiterNote,
  Requirement,
  SupportTicket,
} from "@/types";
import { adminDatasets } from "./admin-data";
import { db, DEMO_USER } from "./db";
import { addDays, nextId, respond } from "./helpers";

let settings: AccountSettings = {
  name: DEMO_USER.name,
  email: "",
  phone: "9876543210",
  city: DEMO_USER.city,
  workMode: "Any",
  expectedSalary: 300000,
  openToGigs: true,
  jobAlerts: true,
  profileVisible: true,
  showSalary: false,
  showCityInCommunity: true,
  cvEmployers: false,
  cvConsultancies: false,
  aiProcessing: true,
  inAppNotifications: true,
};
const tickets: SupportTicket[] = [];
const usage: AgentUsage = { used: 0, limit: 8, rewardsToday: 0, rewardCap: 5, rewardSize: 2, mode: "guide" };
let payout: PayoutMethod | null = null;
const practice: InterviewPractice[] = [];
const interests: OpportunityInterestItem[] = [
  { id: "int-1", name: "Rohit Verma", headline: "Sales associate", city: "Indore", phone: "9000000000", status: "Interest sent", date: addDays(-1) },
];

const QUIZ = [
  { question: "What is 15% of 200?", options: ["20", "30", "15", "35"], answer: 1 },
  { question: "Which is the best way to open a work email?", options: ["Hey!!", "Yo", "Dear Ms. Sharma,", "Listen"], answer: 2 },
  { question: "An Excel formula starts with which symbol?", options: ["=", "#", "?", "&"], answer: 0 },
];

const first = db.companies[0];
let company: EmployerCompany = {
  id: first?.id ?? "co-1",
  name: first?.name ?? "Demo Company",
  industry: first?.industry ?? "Retail",
  city: first?.city ?? "Indore",
  size: first?.size ?? "",
  website: "",
  about: first?.about ?? "",
  verification: "Verified",
};
const employerJobs: EmployerJob[] = db.jobs
  .filter((j) => ["co-1", "co-6", "co-9"].includes(j.companyId))
  .map((j, i) => ({ ...j, status: "Active", applicants: 4 + i * 3 }));
const interviews: Interview[] = structuredClone(db.interviews);

let consultancy: ConsultancyProfile = {
  id: "cons-1",
  name: "TalentBridge Consultants",
  city: "Indore",
  about: "A fictional consultancy used in this preview for finance, sales and support hiring.",
  verification: "Verified",
};
const requirements: Requirement[] = db.jobs.slice(0, 6).map((j, i) => ({
  id: `req-${i}`, title: j.title, city: j.city, openings: j.openings, status: "Open", createdOn: j.postedOn,
}));
const notes: RecruiterNote[] = [
  { id: "n1", candidate: "Priya Nair", body: "Strong communication. Prefers roles within Pune city limits.", date: addDays(-2) },
];

const need = <T extends { id: string }>(items: T[], id: string): T => {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error("Record not found in demo data.");
  return item;
};

const MOCK_ACTIONS: (AdminAction & { next: string })[] = [
  { id: "approve", label: "Approve", when: [], next: "Active" },
  { id: "review", label: "Put under review", when: [], next: "Under review" },
  { id: "suspend", label: "Suspend", when: [], next: "Suspended", destructive: true },
];

export const workspace: Pick<Services, "account" | "employer" | "consultancy"> = {
  account: {
    settings: () => {
      const user = sessionStore.getUser();
      return respond({ ...settings, phone: user?.phone ?? settings.phone });
    },
    updateSettings: (input) => {
      settings = { ...settings, ...input };
      db.passport.name = settings.name;
      db.passport.city = settings.city;
      return respond(settings);
    },
    completeOnboarding: (input) => {
      settings = { ...settings, name: input.fullName, city: input.city, workMode: input.workMode, expectedSalary: input.expectedSalary, openToGigs: input.openToGigs };
      return respond({ ok: true });
    },
    deleteAccount: () => {
      sessionStore.clear();
      return respond({ ok: true });
    },
    tickets: () => respond(tickets),
    createTicket: (input) => {
      const ticket = { id: nextId("tkt"), ...input, status: "Open", date: addDays(0) };
      tickets.unshift(ticket);
      return respond(ticket);
    },
    agentUsage: () => respond({ ...usage, used: db.agentHistory.filter((m) => m.from === "user").length }),
    claimAdReward: () => {
      usage.rewardsToday += 1;
      usage.limit += usage.rewardSize;
      return respond(usage);
    },
    reportAgentReply: ({ reason, text }) => {
      db.safetyReports.unshift({ id: nextId("rep"), type: "AI reply", subject: `${reason} — ${text.slice(0, 200)}`, date: addDays(0), status: "Submitted" });
      return respond({ ok: true });
    },
  },
  employer: {
    company: () => respond(company),
    saveCompany: (input) => {
      company = { ...company, ...input };
      return respond(company);
    },
    jobs: () => respond(employerJobs),
    createJob: (input) => {
      const job: EmployerJob = {
        ...input, id: nextId("job"), companyId: company.id, company: company.name, companyInitials: first?.initials ?? "DC",
        verified: true, distanceKm: 0, experienceMax: input.experienceMin + 3, industry: company.industry, sector: "Private",
        level: input.experienceMin === 0 ? "Fresher" : "Experienced", featured: false, postedOn: addDays(0), deadline: addDays(30),
        responsibilities: [], matchScore: 50, status: "Under review", applicants: 0,
      };
      employerJobs.unshift(job);
      return respond(job);
    },
    setJobOpen: ({ id, open }) => {
      const job = need(employerJobs, id);
      job.status = open ? "Under review" : "Closed";
      return respond(job);
    },
  },
  consultancy: {
    profile: () => respond(consultancy),
    saveProfile: (input) => {
      consultancy = { ...consultancy, ...input };
      return respond(consultancy);
    },
    requirements: () => respond(requirements),
    addRequirement: (input) => {
      const item: Requirement = { ...input, id: nextId("req"), status: "Open", createdOn: addDays(0) };
      requirements.unshift(item);
      return respond(item);
    },
    setRequirementStatus: ({ id, status }) => {
      const item = need(requirements, id);
      item.status = status;
      return respond(item);
    },
    notes: () => respond(notes),
    addNote: ({ candidateId, body }) => {
      const note = { id: nextId("n"), candidate: need(db.candidates, candidateId).name, body, date: addDays(0) };
      notes.unshift(note);
      return respond(note);
    },
  },
};

export const extras = {
  withdraw: (id: string) => {
    need(db.applications, id).status = "Withdrawn";
    return respond({ ok: true });
  },
  disputeTask: ({ taskId, reason }: { taskId: string; reason: string }) => {
    const task = need(db.workerTasks, taskId);
    task.status = "Disputed";
    task.feedback = reason;
    return respond(task);
  },
  interests: () => respond(interests),
  setInterestStatus: ({ interestId, status }: { id: string; interestId: string; status: OpportunityInterestItem["status"] }) => {
    need(interests, interestId).status = status;
    return respond(interests);
  },
  deletePost: (id: string) => {
    const index = db.communityPosts.findIndex((p) => p.id === id);
    if (index >= 0) db.communityPosts.splice(index, 1);
    return respond({ ok: true });
  },
  payoutMethod: () => respond(payout),
  savePayoutMethod: (input: PayoutMethod) => {
    payout = input;
    return respond(input);
  },
  assessmentQuestions: () => respond(QUIZ.map(({ question, options }) => ({ question, options }))),
  submitAssessment: ({ id, answers }: { id: string; answers: number[] }) => {
    const correct = QUIZ.filter((item, i) => item.answer === answers[i]).length;
    const score = Math.round((correct / QUIZ.length) * 100);
    const assessment = need(db.assessments, id);
    assessment.score = score;
    assessment.takenOn = addDays(0);
    return respond({ score, correct, total: QUIZ.length, answers: QUIZ.map((item) => item.answer) });
  },
  savePassport: (input: typeof db.passport) => {
    Object.assign(db.passport, structuredClone(input));
    return respond(db.passport);
  },
  interviewPractice: () => respond(practice),
  saveInterviewPractice: ({ track, answers }: { track: string; answers: { question: string; answer: string }[] }) => {
    const item = { id: nextId("pr"), track, answered: answers.length, feedback: "Add one specific example and a result to each answer.", date: addDays(0) };
    practice.unshift(item);
    return respond(item);
  },
  resume: (id: string) => {
    const c = need(db.candidates, id);
    return respond({
      resume: { ...db.passport, name: c.name, headline: c.headline, city: c.city, skills: c.skills },
      coverNote: "", phone: "9000000000", email: "",
    });
  },
  interviews: () => respond(interviews),
  scheduleInterview: ({ candidateId, ...input }: { candidateId: string; date: string; time: string; mode: Interview["mode"]; round: string }) => {
    const c = need(db.candidates, candidateId);
    c.stage = "Interview";
    const item: Interview = { ...input, id: nextId("iv"), jobTitle: c.appliedFor, company: company.name, candidate: c.name, status: "Scheduled" };
    interviews.unshift(item);
    return respond(item);
  },
  updateInterview: ({ id, ...input }: { id: string; status?: "Completed" | "Cancelled"; date?: string; time?: string }) =>
    respond(Object.assign(need(interviews, id), input)),
  dataset: (section: string): Promise<AdminDataset | null> => {
    const data = adminDatasets[section];
    return respond(data ? { ...data, actions: MOCK_ACTIONS } : null);
  },
  act: ({ section, id, action }: { section: string; id: string; action: string }) => {
    const row = adminDatasets[section]?.rows.find((r) => r.id === id);
    const next = MOCK_ACTIONS.find((a) => a.id === action)?.next;
    if (row && next) row["status"] = next;
    return respond({ ok: true });
  },
};
