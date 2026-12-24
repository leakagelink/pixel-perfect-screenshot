import {
  Activity,
  BadgeIndianRupee,
  BarChart3,
  Bell,
  Bookmark,
  Bot,
  Briefcase,
  Building2,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Compass,
  CreditCard,
  FileBadge,
  FileText,
  Flag,
  Gauge,
  GitBranch,
  Handshake,
  IdCard,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Megaphone,
  MessagesSquare,
  PlusCircle,
  Radar,
  Receipt,
  ScrollText,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
  UsersRound,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";
import type { AppPath } from "@/types/routes";

export interface NavItem {
  label: string;
  to: AppPath;
  icon: LucideIcon;
}
export interface NavGroup {
  label: string | null;
  items: NavItem[];
  /** Only shown to this role (used for super administrator extras). */
  onlyFor?: Role;
}

const item = (label: string, to: AppPath, icon: LucideIcon): NavItem => ({ label, to, icon });

const CANDIDATE: NavGroup[] = [
  {
    label: null,
    items: [
      item("Overview", "/candidate", LayoutDashboard),
      item("Find Jobs", "/candidate/jobs", Search),
      item("My Applications", "/candidate/applications", ClipboardCheck),
      item("Saved Jobs", "/candidate/saved", Bookmark),
      item("AI Job Agent", "/candidate/agent", Bot),
      item("Opportunity Exchange", "/candidate/opportunities", Handshake),
      item("Gigs & Tasks", "/candidate/gigs", Zap),
      item("Career Tools", "/candidate/career-tools", Wrench),
      item("Resume", "/candidate/resume", FileText),
      item("Career Passport", "/candidate/passport", IdCard),
      item("Community", "/candidate/community", MessagesSquare),
      item("My Wallet", "/candidate/wallet", Wallet),
      item("Membership", "/candidate/membership", Star),
      item("Notifications", "/candidate/notifications", Bell),
      item("Settings", "/candidate/settings", Settings),
    ],
  },
  {
    label: "Explore",
    items: [
      item("Career Command Center", "/candidate/command-center", Gauge),
      item("Apply For Me", "/candidate/apply-for-me", Send),
      item("Nearby Job Radar", "/candidate/radar", Radar),
      item("Earn While Searching", "/candidate/earn", BadgeIndianRupee),
      item("Job Safety", "/candidate/safety", ShieldAlert),
    ],
  },
];

const EMPLOYER: NavGroup[] = [
  {
    label: null,
    items: [
      item("Overview", "/employer", LayoutDashboard),
      item("Company Profile", "/employer/company", Building2),
      item("Post a Job", "/employer/post-job", PlusCircle),
      item("Manage Jobs", "/employer/jobs", Briefcase),
      item("Applications", "/employer/applications", ClipboardCheck),
      item("Candidates", "/employer/candidates", Users),
      item("Shortlisted", "/employer/shortlisted", Star),
      item("Interviews", "/employer/interviews", CalendarClock),
      item("Recruitment Pipeline", "/employer/pipeline", GitBranch),
      item("Gigs & Tasks", "/employer/gigs", Zap),
      item("Billing", "/employer/billing", CreditCard),
      item("Analytics", "/employer/analytics", BarChart3),
      item("Settings", "/employer/settings", Settings),
    ],
  },
];

const CONSULTANCY: NavGroup[] = [
  {
    label: null,
    items: [
      item("Overview", "/consultancy", LayoutDashboard),
      item("Consultancy Profile", "/consultancy/profile", Building2),
      item("Requirements", "/consultancy/requirements", ListChecks),
      item("Candidate Database", "/consultancy/candidates", Users),
      item("Interviews", "/consultancy/interviews", CalendarClock),
      item("Placements", "/consultancy/placements", FileBadge),
      item("Notes & Activity", "/consultancy/activity", Activity),
      item("Settings", "/consultancy/settings", Settings),
    ],
  },
];

const PUBLISHER: NavGroup[] = [
  {
    label: null,
    items: [
      item("Overview", "/publisher", LayoutDashboard),
      item("Create Task or Gig", "/publisher/create", PlusCircle),
      item("My Tasks", "/publisher/tasks", ClipboardList),
      item("Review Submissions", "/publisher/submissions", ClipboardCheck),
      item("Disputes", "/publisher/disputes", Flag),
      item("Expenses", "/publisher/expenses", Receipt),
      item("Settings", "/publisher/settings", Settings),
    ],
  },
];

const ADMIN: NavGroup[] = [
  { label: null, items: [item("Overview", "/admin", LayoutDashboard)] },
  {
    label: "People",
    items: [
      item("Candidates", "/admin/candidates", Users),
      item("Employers", "/admin/employers", Building2),
      item("Consultancies", "/admin/consultancies", Briefcase),
    ],
  },
  {
    label: "Hiring",
    items: [
      item("Jobs", "/admin/jobs", Search),
      item("Applications", "/admin/applications", ClipboardCheck),
      item("Opportunities", "/admin/opportunities", Handshake),
      item("Referrals", "/admin/referrals", UsersRound),
    ],
  },
  {
    label: "Gig marketplace",
    items: [
      item("Gigs", "/admin/gigs", Zap),
      item("Microtasks", "/admin/microtasks", ListChecks),
      item("Task Submissions", "/admin/task-submissions", ClipboardList),
    ],
  },
  {
    label: "Money",
    items: [
      item("Wallet", "/admin/wallet", Wallet),
      item("Payouts", "/admin/payouts", BadgeIndianRupee),
      item("Memberships", "/admin/memberships", Star),
      item("Payments", "/admin/payments", CreditCard),
    ],
  },
  {
    label: "Career services",
    items: [
      item("CV Distribution", "/admin/cv-distribution", Send),
      item("Recruiter Outreach", "/admin/recruiter-outreach", Compass),
    ],
  },
  {
    label: "Operations",
    items: [
      item("Community", "/admin/community", MessagesSquare),
      item("Reports", "/admin/reports", Flag),
      item("Support", "/admin/support", LifeBuoy),
      item("Notifications", "/admin/notifications", Bell),
      item("Ad Management", "/admin/ads", Megaphone),
      item("AI Management", "/admin/ai", Sparkles),
      item("Analytics", "/admin/analytics", BarChart3),
      item("Settings", "/admin/settings", Settings),
    ],
  },
  {
    label: "Super administrator",
    onlyFor: "superadmin",
    items: [
      item("Admin Team", "/admin/admin-team", UsersRound),
      item("Audit Log", "/admin/audit-log", ScrollText),
    ],
  },
];

export const ROLE_NAV: Record<Role, NavGroup[]> = {
  candidate: CANDIDATE,
  employer: EMPLOYER,
  consultancy: CONSULTANCY,
  publisher: PUBLISHER,
  admin: ADMIN,
  superadmin: ADMIN,
};

export const navFor = (role: Role): NavGroup[] =>
  ROLE_NAV[role].filter((group) => !group.onlyFor || group.onlyFor === role);

/** Bottom tab bar on phones for job seekers. */
export const CANDIDATE_TABS: NavItem[] = [
  item("Home", "/candidate", LayoutDashboard),
  item("Jobs", "/candidate/jobs", Search),
  item("Gigs", "/candidate/gigs", Zap),
  item("Agent", "/candidate/agent", Bot),
];

export const PUBLIC_TABS: NavItem[] = [
  item("Home", "/", LayoutDashboard),
  item("Jobs", "/jobs", Search),
  item("Gigs", "/gigs", Zap),
  item("Community", "/community", MessagesSquare),
];

export const PORTAL_TABS: Record<Role, NavItem[]> = {
  candidate: CANDIDATE_TABS,
  employer: [
    item("Home", "/employer", LayoutDashboard),
    item("Jobs", "/employer/jobs", Briefcase),
    item("People", "/employer/candidates", Users),
    item("Pipeline", "/employer/pipeline", GitBranch),
  ],
  consultancy: [
    item("Home", "/consultancy", LayoutDashboard),
    item("Roles", "/consultancy/requirements", ListChecks),
    item("People", "/consultancy/candidates", Users),
    item("Interviews", "/consultancy/interviews", CalendarClock),
  ],
  publisher: [
    item("Home", "/publisher", LayoutDashboard),
    item("Create", "/publisher/create", PlusCircle),
    item("Tasks", "/publisher/tasks", ClipboardList),
    item("Review", "/publisher/submissions", ClipboardCheck),
  ],
  admin: [
    item("Home", "/admin", LayoutDashboard),
    item("Jobs", "/admin/jobs", Search),
    item("People", "/admin/candidates", Users),
    item("Money", "/admin/payouts", BadgeIndianRupee),
  ],
  superadmin: [
    item("Home", "/admin", LayoutDashboard),
    item("Jobs", "/admin/jobs", Search),
    item("People", "/admin/candidates", Users),
    item("Money", "/admin/payouts", BadgeIndianRupee),
  ],
};

export const PUBLIC_NAV: { label: string; to: AppPath }[] = [
  { label: "Find Jobs", to: "/jobs" },
  { label: "Find Gigs", to: "/gigs" },
  { label: "Career Tools", to: "/career-tools" },
  { label: "Employers", to: "/employers" },
  { label: "Pricing", to: "/pricing" },
  { label: "Community", to: "/community" },
];

export const PUBLIC_MORE: { label: string; to: AppPath }[] = [
  { label: "About Us", to: "/about" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Recruitment Partners", to: "/recruitment-partners" },
  { label: "Success Stories", to: "/success-stories" },
  { label: "Blog", to: "/blog" },
  { label: "FAQ", to: "/faq" },
  { label: "Contact Us", to: "/contact" },
];

export const LEGAL_NAV: { label: string; to: AppPath }[] = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
  { label: "Ads Policy", to: "/ads-policy" },
  { label: "Refund Policy", to: "/refund-policy" },
  { label: "Delete account", to: "/delete-account" },
];
