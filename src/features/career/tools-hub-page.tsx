import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeIndianRupee, Bot, ClipboardCheck, FileText, Gauge, HeartHandshake, IdCard, Mic, Radar, Send, ShieldAlert, Stethoscope, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/common/page";
import type { AppPath } from "@/types/routes";

const TOOLS: { title: string; body: string; to: AppPath; icon: LucideIcon }[] = [
  { title: "AI Job Agent", body: "Chat about jobs, resume, cover letters and interviews.", to: "/candidate/agent", icon: Bot },
  { title: "Apply For Me", body: "Review and approve applications the agent suggests.", to: "/candidate/apply-for-me", icon: Send },
  { title: "Skill Assessments", body: "Test aptitude, communication and job skills.", to: "/candidate/assessments", icon: ClipboardCheck },
  { title: "AI Interview Simulator", body: "Practise HR, technical and role-specific rounds.", to: "/candidate/interview", icon: Mic },
  { title: "Why Am I Not Getting Hired?", body: "A diagnosis of what is holding you back.", to: "/candidate/diagnosis", icon: Stethoscope },
  { title: "Salary Reality Check", body: "Compare salaries by role, city and experience.", to: "/candidate/salary", icon: BadgeIndianRupee },
  { title: "Career Command Center", body: "Pipeline, weekly report and reminders.", to: "/candidate/command-center", icon: Gauge },
  { title: "Nearby Job Radar", body: "Jobs and gigs around you by distance.", to: "/candidate/radar", icon: Radar },
  { title: "Resume", body: "Build, preview and improve your resume.", to: "/candidate/resume", icon: FileText },
  { title: "Career Passport", body: "Your shareable professional profile.", to: "/candidate/passport", icon: IdCard },
  { title: "CV Distribution", body: "See where your CV was shared and responses.", to: "/candidate/cv-distribution", icon: Send },
  { title: "Rejection Recovery", body: "Feedback, next steps and similar roles.", to: "/candidate/rejection-recovery", icon: HeartHandshake },
  { title: "Job Application Protection", body: "Report fake jobs and read safety guidance.", to: "/candidate/safety", icon: ShieldAlert },
];

export function CareerToolsHubPage() {
  return (
    <>
      <PageHeader title="Career Tools" description="Everything that helps you get hired, in one place." demo={false} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TOOLS.map((tool) => (
          <li key={tool.to}>
            <Link to={tool.to} className="surface flex h-full flex-col p-5 transition-shadow hover:border-primary hover:shadow-elegant">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"><tool.icon className="size-5" /></span>
              <span className="mt-4 font-semibold text-foreground">{tool.title}</span>
              <span className="mt-1 flex-1 text-sm text-muted-foreground">{tool.body}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">Open<ArrowRight className="size-4" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
