/**
 * In-memory demo database. Every record here is fictional sample data.
 * Mock services read and mutate this object; nothing is persisted.
 */
import { CITIES, GIG_CATEGORIES, GIG_GROUPS, PIPELINE_STATUSES } from "@/constants/catalog";
import type {
  AgentMessage,
  Application,
  Assessment,
  CandidateProfile,
  CareerPassport,
  CommunityPost,
  Company,
  CvDistributionItem,
  DiagnosisFactor,
  EarnKind,
  Gig,
  Interview,
  InterviewQuestion,
  Invoice,
  Job,
  JobLevel,
  JobSector,
  JobType,
  NotificationItem,
  Opportunity,
  OpportunityKind,
  Payout,
  PublisherTask,
  Rejection,
  SafetyReport,
  SalaryBenchmark,
  ScamAlert,
  Submission,
  Subscription,
  Transaction,
  TrustIndicator,
  TrustStatus,
  WalletSummary,
  WorkMode,
  WorkerTask,
} from "@/types";
import { initialsOf } from "@/utils/format";
import { addDays, pick } from "./helpers";

export const PEOPLE = [
  "Aarav Sharma", "Priya Nair", "Rohit Verma", "Sneha Kulkarni", "Imran Sheikh", "Kavya Reddy",
  "Manish Patel", "Anjali Singh", "Vikram Joshi", "Pooja Deshmukh", "Arjun Menon", "Neha Agarwal",
  "Sandeep Yadav", "Ritika Banerjee", "Harpreet Kaur", "Farhan Qureshi", "Divya Iyer", "Nikhil Tiwari",
] as const;

export const DEMO_USER = { name: "Ananya Mishra", city: "Indore", headline: "B.Com graduate · Accounts & operations" };

const TRUST_KEYS: [string, string, string][] = [
  ["verification", "Business verification", "Registration documents checked by the platform team."],
  ["salary", "Salary transparency", "Share of postings that show a salary range."],
  ["response", "Employer response", "How consistently applicants hear back."],
  ["reviews", "Candidate reviews", "Feedback left by candidates after interviews."],
  ["complaints", "Complaint resolution", "Whether reported issues were resolved."],
  ["history", "Hiring history", "Whether past postings led to confirmed hires."],
];
const trustFor = (seed: number, verified: boolean): TrustIndicator[] =>
  TRUST_KEYS.map(([key, label, detail], i) => {
    const status: TrustStatus = !verified && i === 0 ? "unverified" : pick(["verified", "verified", "partial"] as const, seed + i);
    return { key, label, status, detail };
  });

const COMPANY_SEED: [string, string, string, string, number, boolean][] = [
  ["Sahyadri Infotech", "IT Services", "Pune", "501–1,000", 2011, true],
  ["Narmada Foods", "FMCG", "Indore", "201–500", 2004, true],
  ["Aravalli Logistics", "Logistics", "Jaipur", "1,001–5,000", 1998, true],
  ["Deccan Health Labs", "Healthcare", "Hyderabad", "201–500", 2009, true],
  ["Ganga Retail Mart", "Retail", "Lucknow", "501–1,000", 2001, false],
  ["Konkan Fintech", "Fintech", "Mumbai", "51–200", 2018, true],
  ["Vindhya Motors", "Manufacturing", "Bhopal", "1,001–5,000", 1992, true],
  ["Malwa Textiles", "Textiles", "Indore", "201–500", 1987, false],
  ["Nilgiri EduTech", "EdTech", "Bengaluru", "51–200", 2019, true],
  ["Satpura Solar Energy", "Energy", "Nagpur", "201–500", 2014, true],
  ["Yamuna Office Services", "Business Services", "Delhi", "201–500", 2008, true],
  ["Mahanadi Finserv", "Financial Services", "Raipur", "501–1,000", 2012, true],
];

const companies: Company[] = COMPANY_SEED.map(([name, industry, city, size, founded, verified], i) => ({
  id: `co-${i + 1}`,
  name,
  initials: initialsOf(name),
  industry,
  city,
  size,
  founded,
  verified,
  about: `${name} is a fictional ${industry.toLowerCase()} organisation based in ${city}, used here as demo data to show how an employer profile looks.`,
  openRoles: 2 + (i % 5),
  trust: trustFor(i, verified),
}));

type JobSeed = [string, number, string[], string, number, number, number, number, JobType, WorkMode, JobSector, JobLevel];
const JOB_SEED: JobSeed[] = [
  ["Junior Software Engineer", 0, ["JavaScript", "React", "SQL"], "B.Tech / B.E.", 450000, 700000, 0, 2, "Full-Time", "Hybrid", "Private", "Fresher"],
  ["Customer Support Executive", 4, ["Communication", "Hindi", "MS Excel"], "Graduate", 240000, 360000, 0, 1, "Full-Time", "On-site", "Private", "Fresher"],
  ["Office Assistant", 10, ["Typing", "Record keeping", "Hindi"], "Graduate", 220000, 320000, 0, 0, "Full-Time", "On-site", "Private", "Fresher"],
  ["Senior Accountant", 5, ["Tally", "GST", "MS Excel"], "Postgraduate", 600000, 900000, 4, 7, "Full-Time", "On-site", "Private", "Experienced"],
  ["Digital Marketing Associate", 8, ["SEO", "Google Ads", "Content"], "Graduate", 300000, 500000, 1, 3, "Full-Time", "Remote", "Private", "Experienced"],
  ["Delivery Associate", 2, ["Two-wheeler licence", "Local routes"], "10th Pass", 180000, 300000, 0, 2, "Part-Time", "On-site", "Private", "Fresher"],
  ["Data Entry Operator", 4, ["Typing", "MS Excel"], "12th Pass", 180000, 260000, 0, 1, "Contract", "Work From Home", "Private", "Fresher"],
  ["Electrician Apprentice", 6, ["Wiring", "Safety practices"], "ITI / Diploma", 140000, 200000, 0, 0, "Apprenticeship", "On-site", "Private", "Fresher"],
  ["Staff Nurse", 3, ["Patient care", "GNM"], "Graduate", 300000, 450000, 1, 4, "Full-Time", "On-site", "Private", "Experienced"],
  ["Relationship Associate", 11, ["Customer service", "MS Excel", "English"], "Graduate", 280000, 400000, 0, 0, "Full-Time", "On-site", "Private", "Fresher"],
  ["Sales Executive", 1, ["Field sales", "Negotiation"], "Graduate", 280000, 420000, 1, 3, "Full-Time", "On-site", "Private", "Experienced"],
  ["UI/UX Design Intern", 8, ["Figma", "Wireframing"], "Graduate", 120000, 180000, 0, 0, "Internship", "Remote", "Private", "Fresher"],
  ["Backend Developer", 5, ["Node.js", "PostgreSQL", "REST APIs"], "B.Tech / B.E.", 900000, 1600000, 3, 6, "Full-Time", "Hybrid", "Private", "Experienced"],
  ["Warehouse Supervisor", 2, ["Inventory", "Team handling"], "Graduate", 350000, 500000, 3, 6, "Full-Time", "On-site", "Private", "Experienced"],
  ["Event Staff (Seasonal)", 4, ["Customer handling", "Flexible hours"], "12th Pass", 150000, 220000, 0, 1, "Temporary", "On-site", "Private", "Fresher"],
  ["Content Writer (Hindi & English)", 8, ["Writing", "Research", "SEO"], "Graduate", 240000, 400000, 0, 2, "Part-Time", "Work From Home", "Private", "Fresher"],
  ["Solar Site Engineer", 9, ["Site surveys", "AutoCAD"], "B.Tech / B.E.", 400000, 650000, 2, 5, "Contract", "On-site", "Private", "Experienced"],
  ["HR Recruiter", 0, ["Sourcing", "Screening", "Communication"], "Postgraduate", 300000, 480000, 1, 3, "Full-Time", "Hybrid", "Private", "Experienced"],
];

const jobs: Job[] = Array.from({ length: 36 }, (_, i) => {
  const [title, companyIndex, skills, education, salaryMin, salaryMax, experienceMin, experienceMax, type, mode, sector, level] = pick(JOB_SEED, i);
  const company = pick(companies, companyIndex);
  const city = i < 18 ? company.city : pick(CITIES, i * 5 + 3);
  return {
    id: `job-${i + 1}`,
    title,
    companyId: company.id,
    company: company.name,
    companyInitials: company.initials,
    verified: company.verified,
    city,
    distanceKm: mode === "Remote" || mode === "Work From Home" ? 0 : ((i * 7) % 45) + 1,
    salaryMin,
    salaryMax,
    experienceMin,
    experienceMax,
    education,
    industry: company.industry,
    skills,
    type,
    mode,
    sector,
    level,
    featured: i % 6 === 0,
    postedOn: addDays(-(i % 12)),
    deadline: addDays((i % 20) + 5),
    description: `${company.name} is hiring a ${title} in ${city}. This is a sample listing written to demonstrate the job detail layout; the role, pay and employer are illustrative.`,
    responsibilities: [
      `Handle day-to-day ${title.toLowerCase()} responsibilities with the ${company.industry.toLowerCase()} team`,
      "Coordinate with your reporting manager on weekly priorities",
      "Maintain accurate records and share regular status updates",
      "Follow company quality, safety and compliance guidelines",
    ],
    matchScore: 62 + ((i * 11) % 36),
    openings: 1 + (i % 6),
  };
});

const applications: Application[] = Array.from({ length: 14 }, (_, i) => {
  const job = pick(jobs, i * 3 + 1);
  return {
    id: `app-${i + 1}`,
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    city: job.city,
    status: pick(PIPELINE_STATUSES.slice(1), i),
    appliedOn: addDays(-(i * 2 + 3)),
    updatedOn: addDays(-(i % 4)),
    candidate: DEMO_USER.name,
  };
});

const interviews: Interview[] = Array.from({ length: 8 }, (_, i) => {
  const job = pick(jobs, i * 4 + 2);
  return {
    id: `int-${i + 1}`,
    jobTitle: job.title,
    company: job.company,
    candidate: i < 3 ? DEMO_USER.name : pick(PEOPLE, i),
    date: addDays(i * 2 - 3),
    time: pick(["10:30 AM", "12:00 PM", "3:15 PM", "5:00 PM"], i),
    mode: pick(["Video", "Phone", "In person"] as const, i),
    round: pick(["HR round", "Technical round", "Manager round"], i),
    status: i * 2 - 3 < 0 ? "Completed" : pick(["Scheduled", "Awaiting confirmation"] as const, i),
  };
});

const GIG_PAY: Record<string, [number, Gig["payUnit"], string, EarnKind]> = {
  Microtasks: [12, "per task", "5–10 min", "Microtask"],
  "Local Gigs": [700, "per day", "1–3 days", "Local gig"],
  "Digital Gigs": [2500, "fixed", "3–7 days", "Freelance project"],
  "Student Opportunities": [350, "per hour", "Weekends", "Weekend job"],
};
const KIND_OVERRIDE: Record<string, EarnKind> = {
  "Paid internships": "Paid internship",
  "Temporary staffing": "Temporary work",
  "Shop assistance": "Part-time job",
  "Restaurant assistance": "Part-time job",
  Tutoring: "Part-time job",
};
const PUBLISHERS = ["Narmada Foods", "Nilgiri EduTech", "Ganga Retail Mart", "Konkan Fintech", "Aravalli Logistics", "Saanjh Events (sample)"];

let gigIndex = 0;
const gigs: Gig[] = GIG_GROUPS.flatMap((group) =>
  GIG_CATEGORIES[group].map((category): Gig => {
    const i = gigIndex++;
    const [basePay, payUnit, duration, kind] = GIG_PAY[group] ?? [100, "fixed", "1 day", "Microtask"];
    const remote = group === "Microtasks" || group === "Digital Gigs";
    return {
      id: `gig-${i + 1}`,
      title: `${category} — ${pick(["quick batch", "weekend shift", "short project", "pilot assignment"], i)}`,
      group,
      category,
      kind: KIND_OVERRIDE[category] ?? kind,
      publisher: pick(PUBLISHERS, i),
      verified: i % 4 !== 3,
      pay: basePay + (i % 5) * Math.round(basePay / 4),
      payUnit,
      duration,
      city: remote ? "Anywhere in India" : pick(CITIES, i * 3),
      remote,
      difficulty: pick(["Easy", "Medium", "Easy", "Advanced"] as const, i),
      deadline: addDays((i % 9) + 2),
      requirements: [
        remote ? "Smartphone or laptop with internet" : "Able to travel within the city",
        pick(["Basic Hindi and English", "Attention to detail", "Prior experience preferred", "Students welcome"], i),
      ],
      description: `Sample ${category.toLowerCase()} listing published by a demo task publisher. Pay, duration and requirements are illustrative.`,
      instructions: [
        "Read the brief and the quality checklist carefully",
        "Complete the work within the deadline",
        "Upload proof of work or attach the required files",
        "Wait for the publisher to review and approve",
      ],
      slots: 3 + (i % 20),
      popular: i % 3 === 0,
    };
  }),
);

const workerTasks: WorkerTask[] = Array.from({ length: 9 }, (_, i) => {
  const gig = pick(gigs, i * 2);
  const status = pick(["Active", "Active", "Submitted", "Approved", "Approved", "Rejected"] as const, i);
  return {
    id: `task-${i + 1}`,
    gigId: gig.id,
    title: gig.title,
    publisher: gig.publisher,
    pay: gig.pay,
    deadline: addDays(i - 2),
    status,
    feedback: status === "Rejected" ? "Screenshots were unclear. Please resubmit with full-page captures." : null,
  };
});

const publisherTasks: PublisherTask[] = Array.from({ length: 10 }, (_, i) => {
  const gig = pick(gigs, i * 3 + 1);
  const budget = 4000 + i * 2500;
  return {
    id: `pt-${i + 1}`,
    title: gig.title,
    category: gig.category,
    budget,
    spent: Math.round((budget * ((i * 17) % 90)) / 100),
    workersNeeded: 5 + i * 2,
    workersAssigned: 2 + i,
    deadline: addDays(i + 1),
    status: pick(["Active", "In review", "Active", "Completed", "Draft", "Paused"] as const, i),
  };
});

const submissions: Submission[] = Array.from({ length: 12 }, (_, i) => ({
  id: `sub-${i + 1}`,
  taskTitle: pick(publisherTasks, i).title,
  worker: pick(PEOPLE, i + 2),
  workerCity: pick(CITIES, i * 2),
  completedTasks: 4 + i * 3,
  submittedOn: addDays(-(i % 5)),
  files: [`proof-${i + 1}.jpg`, ...(i % 2 === 0 ? [`report-${i + 1}.pdf`] : [])],
  note: "Completed as per the brief. Proof attached for review.",
  pay: pick(publisherTasks, i).budget / 20,
  status: pick(["Pending", "Pending", "Approved", "Rejected", "Disputed"] as const, i),
  feedback: null,
}));

const OPP_KINDS: OpportunityKind[] = ["Employee Referral", "Local Hiring", "Temporary Job", "Part-Time", "Freelance", "Paid Internship"];
const opportunities: Opportunity[] = Array.from({ length: 18 }, (_, i) => {
  const job = pick(jobs, i * 2 + 5);
  const kind = pick(OPP_KINDS, i);
  return {
    id: `opp-${i + 1}`,
    title: kind === "Employee Referral" ? `Referral: ${job.title}` : job.title,
    kind,
    company: job.company,
    city: job.city,
    sharedBy: pick(PEOPLE, i + 4),
    verified: i % 3 !== 2,
    employerAuthorized: i % 3 !== 2,
    postedOn: addDays(-(i % 9)),
    description: `A ${kind.toLowerCase()} opportunity shared on the exchange as sample data. The employer reviews every expression of interest before taking it forward.`,
    pay: pick(["₹18,000 / month", "₹25,000 / month", "₹600 / day", "₹12,000 stipend", "₹4.2 LPA"], i),
    status: pick(["Open", "Open", "Under review", "Closed"] as const, i),
    interested: 3 + ((i * 7) % 40),
    myInterest: i === 1 ? "Employer reviewing" : i === 4 ? "Shortlisted" : null,
    mine: i === 0,
  };
});

const POST_TEXT: [CommunityPost["category"], string][] = [
  ["Success Story", "After four months of searching I joined as an accounts assistant last week. What helped most: rewriting my resume around results and practising mock interviews daily."],
  ["Job Vacancy", "Our Indore warehouse team is hiring two inventory assistants. 12th pass with basic Excel is enough. Apply through the company page only."],
  ["Interview Experience", "Three rounds for a support role: typing test, a roleplay call, then HR. The roleplay was about calming an upset customer — stay polite and summarise the issue."],
  ["Salary Discussion", "For freshers in digital marketing in Tier-2 cities, what monthly salary range are people seeing? Offers I've seen are between ₹15k and ₹22k."],
  ["Career Discussion", "Is it worth doing a Tally + GST course after B.Com, or should I focus on advanced Excel first?"],
  ["Employee Referral", "My team has an opening for a junior tester. I can refer candidates through the official referral programme — the employer makes the final decision."],
];
const communityPosts: CommunityPost[] = Array.from({ length: 12 }, (_, i) => {
  const [category, body] = pick(POST_TEXT, i);
  const author = i === 0 ? DEMO_USER.name : pick(PEOPLE, i * 3);
  return {
    id: `post-${i + 1}`,
    author,
    mine: i === 0,
    authorInitials: initialsOf(author),
    authorHeadline: pick(["Accounts assistant", "Operations executive", "Final-year student", "HR associate", "Freelance designer"], i),
    city: pick(CITIES, i * 2 + 1),
    category,
    body,
    likes: 4 + ((i * 13) % 60),
    liked: false,
    following: i % 4 === 0,
    reported: false,
    moderation: i === 7 ? "Under review" : "Published",
    comments: Array.from({ length: i % 3 }, (_c, c) => ({
      id: `cm-${i}-${c}`,
      author: pick(PEOPLE, i + c + 5),
      body: pick(["Congratulations, and thanks for sharing!", "This is really useful.", "Could you share which skills they tested?"], c + i),
      date: addDays(-(c + 1)),
    })),
    date: addDays(-(i % 10)),
  };
});

const candidates: CandidateProfile[] = PEOPLE.map((name, i) => {
  const job = pick(jobs, i * 2);
  return {
    id: `cand-${i + 1}`,
    name,
    initials: initialsOf(name),
    headline: `${job.title} · ${i % 7} yrs experience`,
    city: pick(CITIES, i * 3 + 2),
    experienceYears: i % 7,
    education: job.education,
    skills: job.skills,
    expectedSalary: job.salaryMin + 40000,
    appliedFor: job.title,
    stage: pick(["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"] as const, i),
    matchScore: 58 + ((i * 9) % 40),
    cvConsent: i % 4 !== 3,
    lastActive: addDays(-(i % 6)),
  };
});

const wallet: WalletSummary = { available: 3480, pending: 1250, totalEarned: 12730, withdrawn: 8000 };
const transactions: Transaction[] = Array.from({ length: 14 }, (_, i) => {
  const credit = i % 4 !== 3;
  return {
    id: `txn-${i + 1}`,
    title: credit ? pick(gigs, i * 2).title : "Withdrawal to bank account",
    source: credit ? pick(PUBLISHERS, i) : "Bank transfer",
    type: credit ? "credit" : "debit",
    amount: credit ? 120 + ((i * 190) % 1400) : 2000,
    date: addDays(-(i * 2)),
    status: i === 0 ? "Pending" : "Completed",
  };
});
const payouts: Payout[] = [
  { id: "pay-1", amount: 2000, requestedOn: addDays(-4), method: "Bank account ••4521", status: "Processing" },
  { id: "pay-2", amount: 3000, requestedOn: addDays(-18), method: "UPI", status: "Paid" },
  { id: "pay-3", amount: 3000, requestedOn: addDays(-41), method: "Bank account ••4521", status: "Paid" },
];
const earningsSeries = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: 900 + ((i * 730) % 2600) }));

const subscription: Subscription = { planId: "free", startedOn: null, expiresOn: null, autoRenew: false };
const invoices: Invoice[] = [
  { id: "INV-DEMO-0031", plan: "Career Plus", amount: 299, date: addDays(-95), status: "Paid", method: "UPI" },
  { id: "INV-DEMO-0018", plan: "Career Plus", amount: 299, date: addDays(-140), status: "Refunded", method: "Card" },
];

const ASSESS: [string, Assessment["category"]][] = [
  ["Aptitude test", "Aptitude"], ["Logical reasoning", "Aptitude"], ["Communication test", "Communication"],
  ["English proficiency", "Communication"], ["MS Excel", "Technical"], ["Programming basics", "Technical"],
  ["Digital marketing", "Business"], ["Sales fundamentals", "Business"], ["Accounting & GST", "Business"],
  ["Retail operations (industry)", "Industry"], ["Banking awareness (industry)", "Industry"],
];
const assessments: Assessment[] = ASSESS.map(([name, category], i) => {
  const taken = i % 3 !== 2;
  return {
    id: `as-${i + 1}`,
    name,
    category,
    minutes: 15 + (i % 4) * 5,
    questions: 20 + (i % 3) * 5,
    score: taken ? 48 + ((i * 17) % 47) : null,
    takenOn: taken ? addDays(-(i * 6 + 2)) : null,
  };
});

const diagnosis: DiagnosisFactor[] = [
  { key: "resume", label: "Resume quality", score: 58, summary: "Your resume lists duties but few measurable results.", suggestions: ["Add 2–3 outcomes with numbers", "Move skills above education", "Keep it to one page"] },
  { key: "skills", label: "Skills gap", score: 46, summary: "Roles you apply to often ask for GST filing and advanced Excel.", suggestions: ["Take the MS Excel assessment", "Complete a short GST practical course"] },
  { key: "qualification", label: "Qualification matching", score: 82, summary: "Your degree meets the requirement for most roles you applied to.", suggestions: ["Keep targeting graduate-level roles"] },
  { key: "experience", label: "Experience matching", score: 61, summary: "Several applications asked for 2+ years; you have under one.", suggestions: ["Filter for fresher and 0–1 year roles", "Add internship and project work"] },
  { key: "salary", label: "Salary expectations", score: 70, summary: "Your expected salary is slightly above the typical range for entry roles in your city.", suggestions: ["Compare with the Salary Check"] },
  { key: "applications", label: "Application analysis", score: 54, summary: "Most applications were sent more than a week after posting.", suggestions: ["Turn on job alerts", "Apply within the first three days"] },
];

const salaryBenchmarks: SalaryBenchmark[] = (
  [
    ["Accountant", "Finance", 260000], ["Software Engineer", "IT Services", 480000], ["Digital Marketer", "Marketing", 300000],
    ["Sales Executive", "FMCG", 270000], ["Customer Support", "BPO", 230000], ["Staff Nurse", "Healthcare", 290000],
  ] as [string, string, number][]
).flatMap(([role, industry, base], r) =>
  (["Mumbai", "Bengaluru", "Pune", "Indore", "Lucknow", "Jaipur"] as const).flatMap((city, c) =>
    (["0-2 yrs", "3-5 yrs", "6-10 yrs"] as const).map((experience, e): SalaryBenchmark => {
      const median = Math.round((base * (1 + e * 0.65) * (c < 3 ? 1.25 - c * 0.05 : 0.95 - (c - 3) * 0.03)) / 1000) * 1000 + r * 1000;
      return { role, city, industry, experience, low: Math.round(median * 0.78), median, high: Math.round(median * 1.32) };
    }),
  ),
);

const cvDistribution: CvDistributionItem[] = Array.from({ length: 12 }, (_, i) => {
  const status = pick(["Shared", "Viewed", "Responded", "Queued", "Interview invite", "Shared"] as const, i);
  return {
    id: `cvd-${i + 1}`,
    target: i % 3 === 2 ? pick(["TalentBridge Consultants (sample)", "Udaan Staffing (sample)", "Prerna HR Services (sample)"], i) : pick(companies, i).name,
    targetType: i % 3 === 2 ? "Consultancy" : "Company",
    city: pick(CITIES, i * 2),
    sharedOn: addDays(-(i + 1)),
    status,
    response: status === "Responded" ? "Profile kept on file for upcoming roles." : status === "Interview invite" ? "Invited for a first-round call." : null,
  };
});

const rejections: Rejection[] = Array.from({ length: 5 }, (_, i) => {
  const job = pick(jobs, i * 5 + 3);
  return {
    id: `rej-${i + 1}`,
    jobTitle: job.title,
    company: job.company,
    date: addDays(-(i * 6 + 4)),
    stage: pick(["Resume screening", "Interview", "Assessment"], i),
    feedback: i % 2 === 0 ? pick(["Looking for more hands-on experience with the listed tools.", "Strong communication, but the role needed prior field experience."], i) : null,
    improvements: ["Tailor your resume to the job description", "Practise two mock interviews for this role type"],
    skills: job.skills.slice(0, 2),
  };
});

const safetyReports: SafetyReport[] = [
  { id: "rep-1", type: "Payment demand", subject: "Recruiter asked for a registration fee", date: addDays(-9), status: "Action taken" },
  { id: "rep-2", type: "Fake job", subject: "Listing copied from another company", date: addDays(-2), status: "Under review" },
];
const scamAlerts: ScamAlert[] = [
  { id: "al-1", title: "Never pay to get a job", body: "Genuine employers do not ask for registration, training or security deposits.", tone: "danger" },
  { id: "al-2", title: "Check the employer's verification status", body: "Look for the verified badge and read the trust indicators before sharing documents.", tone: "warning" },
  { id: "al-3", title: "Keep OTPs and bank details private", body: "No recruiter needs your OTP, UPI PIN or card number.", tone: "info" },
];

const interviewQuestions: InterviewQuestion[] = [
  { id: "q1", track: "HR", question: "Tell me about yourself.", tip: "Cover education, one strength and why this role — in under two minutes." },
  { id: "q2", track: "HR", question: "Why do you want to work with us?", tip: "Link something specific about the company to your goals." },
  { id: "q3", track: "HR", question: "Describe a time you handled a difficult situation.", tip: "Use Situation, Task, Action, Result." },
  { id: "q4", track: "Technical", question: "How would you find duplicate entries in a large spreadsheet?", tip: "Mention conditional formatting, COUNTIF or Remove Duplicates." },
  { id: "q5", track: "Technical", question: "Explain the difference between a debit and a credit entry.", tip: "Give a simple real example." },
  { id: "q6", track: "Technical", question: "What is a REST API?", tip: "Describe resources, HTTP methods and statelessness." },
  { id: "q7", track: "Role-specific", question: "A customer is upset about a delayed order. What do you do?", tip: "Acknowledge, apologise, give a clear next step." },
  { id: "q8", track: "Role-specific", question: "How do you plan your day when visiting ten retail outlets?", tip: "Talk about route planning and priorities." },
];

const notifications: NotificationItem[] = (
  [
    ["Job Alerts", "5 new jobs match your profile", "Accounts and operations roles near Indore."],
    ["Application Updates", "Your application was viewed", "Narmada Foods opened your resume."],
    ["Interviews", "Interview scheduled", "HR round on the upcoming Thursday at 10:30 AM."],
    ["Recruiter Messages", "New message from a recruiter", "Please confirm your availability for a call."],
    ["Gig Opportunities", "New weekend gigs nearby", "Event assistance and field survey gigs are open."],
    ["Task Deadlines", "Task due tomorrow", "Image tagging batch needs to be submitted."],
    ["Task Approvals", "Task approved", "Your data entry submission was approved."],
    ["Payments", "Earnings added to pending balance", "₹320 will be available after review."],
    ["Membership", "Explore Career Plus", "Get job alerts and an ad-free experience."],
    ["Community", "Someone replied to your post", "A member answered your salary question."],
    ["Career Reminders", "Complete your profile", "Add your skills to improve matching."],
  ] as [NotificationItem["category"], string, string][]
).map(([category, title, body], i) => ({ id: `n-${i + 1}`, category, title, body, date: addDays(-(i % 6)), read: i > 4 }));

const passport: CareerPassport = {
  name: DEMO_USER.name,
  headline: DEMO_USER.headline,
  city: DEMO_USER.city,
  about: "Detail-oriented commerce graduate with internship experience in accounts payable and vendor reconciliation.",
  skills: ["Tally", "MS Excel", "GST basics", "Communication", "Data entry"],
  education: [
    { title: "B.Com", org: "A state university, Indore (sample)", period: "2022 – 2025", detail: "Accounting & finance" },
    { title: "Higher Secondary (12th)", org: "State board school (sample)", period: "2020 – 2022", detail: "Commerce" },
  ],
  experience: [
    { title: "Accounts Intern", org: "Narmada Foods", period: "Jan 2025 – Jun 2025", detail: "Vendor reconciliation, invoice entry and monthly GST support." },
    { title: "Data Entry (part-time)", org: "Ganga Retail Mart", period: "2024", detail: "Maintained daily stock sheets in Excel." },
  ],
  certifications: [
    { title: "Tally with GST", org: "Skill institute (sample)", period: "2025", detail: "Practical certification" },
    { title: "Advanced Excel", org: "Online course (sample)", period: "2024", detail: "Pivot tables and lookups" },
  ],
  portfolio: [{ title: "Monthly expense dashboard", org: "Personal project", period: "2025", detail: "Excel dashboard built from sample ledger data." }],
};

const agentHistory: AgentMessage[] = [
  { id: "m1", from: "agent", text: `Namaste ${DEMO_USER.name.split(" ")[0]}! I'm your career agent in this demo. Ask me about jobs, your resume or interview preparation.` },
];

export const db = {
  companies, jobs, applications, interviews, gigs, workerTasks, publisherTasks, submissions, opportunities,
  communityPosts, candidates, wallet, transactions, payouts, earningsSeries, subscription, invoices, assessments,
  diagnosis, salaryBenchmarks, cvDistribution, rejections, safetyReports, scamAlerts, interviewQuestions,
  notifications, passport, agentHistory,
  savedJobIds: ["job-2", "job-7", "job-13"] as string[],
};
