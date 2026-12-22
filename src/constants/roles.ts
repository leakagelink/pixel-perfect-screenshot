import { Briefcase, Building2, ClipboardList, ShieldCheck, ShieldEllipsis, UserRound, type LucideIcon } from "lucide-react";
import type { Role } from "@/types";
import type { AppPath } from "@/types/routes";

export interface RoleMeta {
  id: Role;
  label: string;
  description: string;
  home: AppPath;
  icon: LucideIcon;
}

export const ROLES: RoleMeta[] = [
  { id: "candidate", label: "Job Seeker", description: "Find jobs and gigs, use career tools, manage applications and earnings.", home: "/candidate", icon: UserRound },
  { id: "employer", label: "Employer", description: "Post jobs, review applicants, schedule interviews and track hiring.", home: "/employer", icon: Building2 },
  { id: "consultancy", label: "Recruitment Consultancy", description: "Manage client requirements, candidates, interviews and placements.", home: "/consultancy", icon: Briefcase },
  { id: "publisher", label: "Task Publisher", description: "Publish microtasks and gigs, review submissions and track spend.", home: "/publisher", icon: ClipboardList },
  { id: "admin", label: "Platform Administrator", description: "Manage users, listings, payouts, memberships and moderation.", home: "/admin", icon: ShieldCheck },
  { id: "superadmin", label: "Super Administrator", description: "Everything an administrator sees, plus the admin team and audit log.", home: "/admin", icon: ShieldEllipsis },
];

export const roleMeta = (role: Role): RoleMeta => ROLES.find((r) => r.id === role) ?? (ROLES[0] as RoleMeta);
