import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";

const col = (key: string, label: string, kind: "text" | "status" | "inr" | "date" = "text") => ({ key, label, kind });

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async metrics() {
    const [users, candidates, employers, consultancies, companies, jobs, applications, interviews, hires, paid, revenue, gigs, pendingPayouts] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { primaryRole: "CANDIDATE", deletedAt: null } }),
      this.prisma.employerProfile.count(),
      this.prisma.consultancyProfile.count(),
      this.prisma.company.count({ where: { verified: true } }),
      this.prisma.job.count({ where: { status: "PUBLISHED" } }),
      this.prisma.application.count(),
      this.prisma.interview.count(),
      this.prisma.application.count({ where: { status: "HIRED" } }),
      this.prisma.membership.count({ where: { status: "ACTIVE", planId: { not: "free" } } }),
      this.prisma.invoice.aggregate({ where: { status: "PAID" }, _sum: { amountInr: true } }),
      this.prisma.taskAssignment.count(),
      this.prisma.payout.aggregate({ where: { status: { in: ["REQUESTED", "PROCESSING"] } }, _sum: { amountPaise: true } }),
    ]);
    const metric = (label: string, value: number, format: "number" | "inr" = "number") => ({ label, value, format, change: "Live" });
    return [
      metric("Total Users", users),
      metric("Active Candidates", candidates),
      metric("Employers", employers),
      metric("Consultancies", consultancies),
      metric("Verified Companies", companies),
      metric("Active Jobs", jobs),
      metric("Applications", applications),
      metric("Interviews", interviews),
      metric("Hires", hires),
      metric("Paid Members", paid),
      metric("Revenue", revenue._sum.amountInr ?? 0, "inr"),
      metric("Gig Transactions", gigs),
      metric("Pending Payouts", Math.round((pendingPayouts._sum.amountPaise ?? 0) / 100), "inr"),
    ];
  }

  async growthSeries() {
    const users = await this.prisma.user.findMany({ select: { createdAt: true } });
    const apps = await this.prisma.application.findMany({ select: { appliedOn: true } });
    const months = new Map<string, { value: number; secondary: number }>();
    for (const user of users) {
      const label = user.createdAt.toLocaleString("en-IN", { month: "short" });
      const current = months.get(label) ?? { value: 0, secondary: 0 };
      current.value += 1;
      months.set(label, current);
    }
    for (const app of apps) {
      const label = app.appliedOn.toLocaleString("en-IN", { month: "short" });
      const current = months.get(label) ?? { value: 0, secondary: 0 };
      current.secondary += 1;
      months.set(label, current);
    }
    return [...months.entries()].map(([label, point]) => ({ label, ...point }));
  }

  async dataset(section: string) {
    switch (section) {
      case "candidates":
        return this.table(section, "Candidates", "Job seeker accounts and their profile status.", [col("name", "Name"), col("city", "City"), col("plan", "Plan"), col("status", "Status", "status"), col("joined", "Joined", "date")], ["status", "plan", "city"],
          (await this.prisma.user.findMany({ where: { primaryRole: "CANDIDATE" }, include: { candidateProfile: true, memberships: { where: { status: "ACTIVE" }, take: 1 } } })).map((user) => ({
            id: user.id, name: user.name, city: user.candidateProfile?.city ?? "", plan: user.memberships[0]?.planId ?? "free", status: user.status, joined: isoDate(user.createdAt),
          })));
      case "employers":
        return this.table(section, "Employers", "Employer accounts and verification state.", [col("name", "Company"), col("industry", "Industry"), col("city", "City"), col("jobs", "Active jobs"), col("status", "Verification", "status")], ["status", "industry"],
          (await this.prisma.employerProfile.findMany({ include: { company: { include: { jobs: true } } } })).map((item) => ({
            id: item.id, name: item.company.name, industry: item.company.industry, city: item.company.city, jobs: item.company.jobs.length, status: item.verificationStatus,
          })));
      case "consultancies":
        return this.table(section, "Consultancies", "Recruitment partners on the network.", [col("name", "Consultancy"), col("city", "City"), col("recruiters", "Recruiters"), col("placements", "Placements"), col("status", "Verification", "status")], ["status", "city"],
          (await this.prisma.consultancyProfile.findMany()).map((item) => ({ id: item.id, name: item.name, city: item.city, recruiters: 1, placements: 0, status: item.verificationStatus })));
      case "jobs":
        return this.table(section, "Jobs", "All job postings across employers.", [col("title", "Job"), col("company", "Company"), col("city", "City"), col("type", "Type"), col("status", "Status", "status"), col("posted", "Posted", "date")], ["status", "type", "city"],
          (await this.prisma.job.findMany({ include: { company: true } })).map((job) => ({ id: job.id, title: job.title, company: job.company.name, city: job.city, type: job.type, status: job.status, posted: isoDate(job.postedOn) })));
      case "applications":
        return this.table(section, "Applications", "Applications moving through employer pipelines.", [col("candidate", "Candidate"), col("job", "Job"), col("company", "Company"), col("status", "Status", "status"), col("applied", "Applied", "date")], ["status"],
          (await this.prisma.application.findMany({ include: { candidate: true, job: { include: { company: true } } } })).map((item) => ({
            id: item.id, candidate: item.candidate.name, job: item.job.title, company: item.job.company.name, status: item.status, applied: isoDate(item.appliedOn),
          })));
      case "opportunities":
        return this.table(section, "Opportunities", "Posts on the Opportunity Exchange.", [col("title", "Opportunity"), col("kind", "Category"), col("sharedBy", "Shared by"), col("status", "Status", "status"), col("posted", "Posted", "date")], ["status", "kind"],
          (await this.prisma.opportunity.findMany()).map((item) => ({ id: item.id, title: item.title, kind: item.kind, sharedBy: item.sharedById, status: item.status, posted: isoDate(item.createdAt) })));
      case "gigs":
        return this.table(section, "Gigs", "Local, digital and student gigs.", [col("title", "Gig"), col("publisher", "Publisher"), col("city", "Location"), col("pay", "Pay", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.gig.findMany({ where: { group: { not: "Microtasks" } }, include: { publisher: true } })).map((item) => ({ id: item.id, title: item.title, publisher: item.publisher.displayName, city: item.city, pay: item.pay, status: item.status })));
      case "microtasks":
        return this.table(section, "Microtasks", "Small online tasks published on the marketplace.", [col("title", "Task"), col("publisher", "Publisher"), col("slots", "Slots"), col("pay", "Pay", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.gig.findMany({ where: { group: "Microtasks" }, include: { publisher: true } })).map((item) => ({ id: item.id, title: item.title, publisher: item.publisher.displayName, slots: item.slots, pay: item.pay, status: item.status })));
      case "task-submissions":
        return this.table(section, "Task Submissions", "Work submitted by gig workers.", [col("worker", "Worker"), col("task", "Task"), col("pay", "Pay", "inr"), col("status", "Status", "status"), col("date", "Submitted", "date")], ["status"],
          (await this.prisma.taskSubmission.findMany({ include: { assignment: { include: { gig: true } } } })).map((item) => ({ id: item.id, worker: item.assignment.workerId, task: item.assignment.gig.title, pay: item.assignment.gig.pay, status: item.status, date: isoDate(item.createdAt) })));
      case "wallet":
        return this.table(section, "Wallet", "Worker wallet balances.", [col("user", "User"), col("available", "Available", "inr"), col("pending", "Pending", "inr"), col("earned", "Total earned", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.wallet.findMany({ include: { user: true, ledger: true } })).map((wallet) => ({
            id: wallet.id, user: wallet.user.name, available: 0, pending: 0, earned: wallet.ledger.filter((line) => line.type === "CREDIT" && line.status === "COMPLETED").reduce((sum, line) => sum + line.amountPaise / 100, 0), status: wallet.user.status,
          })));
      case "payouts":
        return this.table(section, "Payouts", "Withdrawal requests awaiting processing.", [col("user", "User"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("requested", "Requested", "date")], ["status", "method"],
          (await this.prisma.payout.findMany({ include: { wallet: { include: { user: true } } } })).map((item) => ({ id: item.id, user: item.wallet.user.name, amount: item.amountPaise / 100, method: item.method, status: item.status, requested: isoDate(item.requestedAt) })));
      case "payments":
        return this.table(section, "Payments", "Membership payments and refunds.", [col("user", "User"), col("plan", "Plan"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "plan"],
          (await this.prisma.invoice.findMany({ include: { user: true } })).map((item) => ({ id: item.id, user: item.user.name, plan: item.planName, amount: item.amountInr, method: item.method, status: item.status, date: isoDate(item.issuedAt) })));
      case "community":
        return this.table(section, "Community", "Posts and moderation queue.", [col("author", "Author"), col("category", "Category"), col("likes", "Likes"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "category"],
          (await this.prisma.communityPost.findMany({ include: { author: true, likes: true } })).map((item) => ({ id: item.id, author: item.author.name, category: item.category, likes: item.likes.length, status: item.moderation, date: isoDate(item.createdAt) })));
      case "reports":
        return this.table(section, "Reports", "Fake job, scam and content reports from users.", [col("reporter", "Reported by"), col("type", "Type"), col("subject", "Subject"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "type"],
          (await this.prisma.safetyReport.findMany({ include: { user: true } })).map((item) => ({ id: item.id, reporter: item.user.name, type: item.type, subject: item.subject, status: item.status, date: isoDate(item.createdAt) })));
      case "support":
        return this.table(section, "Support", "Help requests from users.", [col("user", "User"), col("topic", "Topic"), col("priority", "Priority", "status"), col("status", "Status", "status"), col("date", "Opened", "date")], ["status", "priority"],
          (await this.prisma.supportTicket.findMany({ include: { user: true } })).map((item) => ({ id: item.id, user: item.user.name, topic: item.topic, priority: item.priority, status: item.status, date: isoDate(item.createdAt) })));
      case "notifications":
        return this.table(section, "Notifications", "Announcements sent to users.", [col("title", "Title"), col("audience", "Audience"), col("channel", "Channel"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "audience"],
          (await this.prisma.notification.findMany({ take: 100, orderBy: { createdAt: "desc" } })).map((item) => ({ id: item.id, title: item.title, audience: item.userId, channel: "In-app", status: item.read ? "Read" : "Sent", date: isoDate(item.createdAt) })));
      case "admin-team":
        return this.table(section, "Admin Team", "Administrator accounts and their access level (super administrators only).", [col("name", "Name"), col("role", "Role"), col("access", "Access areas"), col("status", "Status", "status"), col("lastActive", "Last active", "date")], ["status", "role"],
          (await this.prisma.user.findMany({ where: { primaryRole: { in: ["ADMIN", "SUPER_ADMIN", "MODERATOR"] } } })).map((item) => ({ id: item.id, name: item.name, role: item.primaryRole, access: item.primaryRole === "SUPER_ADMIN" ? "Everything" : "Operations", status: item.status, lastActive: isoDate(item.lastLoginAt) })));
      case "audit-log":
        return this.table(section, "Audit Log", "Sensitive actions taken by administrators (super administrators only).", [col("admin", "Admin"), col("action", "Action"), col("target", "Target"), col("status", "Result", "status"), col("date", "Date", "date")], ["status"],
          (await this.prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 200 })).map((item) => ({ id: item.id, admin: item.actor?.name ?? "System", action: item.action, target: item.target, status: item.result, date: isoDate(item.createdAt) })));
      case "referrals":
        return this.table(section, "Referrals", "Employee referrals and employer decisions.", [col("referrer", "Referred by"), col("candidate", "Candidate"), col("company", "Company"), col("status", "Status", "status"), col("date", "Date", "date")], ["status"],
          (await this.prisma.referral.findMany()).map((item) => ({ id: item.id, referrer: item.referrerId, candidate: item.candidateId ?? "", company: item.company, status: item.status, date: isoDate(item.createdAt) })));
      case "recruiter-outreach":
        return this.table(section, "Recruiter Outreach", "Outreach done for paid members.", [col("candidate", "Candidate"), col("target", "Recruiter / company"), col("channel", "Channel"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "channel"],
          (await this.prisma.recruiterOutreach.findMany()).map((item) => ({ id: item.id, candidate: item.candidateId, target: item.target, channel: item.channel, status: item.status, date: isoDate(item.createdAt) })));
      case "cv-distribution":
        return this.table(section, "CV Distribution", "CV distribution campaigns.", [col("candidate", "Candidate"), col("status", "Status", "status"), col("date", "Date", "date")], ["status"],
          (await this.prisma.cvDistributionCampaign.findMany()).map((item) => ({ id: item.id, candidate: item.candidateId, status: item.status, date: isoDate(item.createdAt) })));
      case "memberships":
        return this.table(section, "Memberships", "Active and historical memberships.", [col("user", "User"), col("plan", "Plan"), col("status", "Status", "status"), col("expires", "Expires", "date")], ["status", "plan"],
          (await this.prisma.membership.findMany({ include: { user: true } })).map((item) => ({ id: item.id, user: item.user.name, plan: item.planId, status: item.status, expires: isoDate(item.expiresOn) })));
      default:
        return null;
    }
  }

  async approveJob(id: string) {
    return this.prisma.job.update({ where: { id }, data: { status: "PUBLISHED" } });
  }

  async approveGig(id: string) {
    return this.prisma.gig.update({ where: { id }, data: { status: "PUBLISHED" } });
  }

  async approveOpportunity(id: string) {
    return this.prisma.opportunity.update({ where: { id }, data: { status: "PUBLISHED", verified: true } });
  }

  async processPayout(id: string, status: "PROCESSING" | "PAID" | "REJECTED" | "FAILED") {
    const payout = await this.prisma.payout.update({ where: { id }, data: { status, processedAt: new Date() } });
    if (status === "PAID") {
      await this.prisma.ledgerTransaction.updateMany({ where: { idempotencyKey: `payout-debit:${id}` }, data: { status: "COMPLETED" } });
    }
    if (status === "REJECTED" || status === "FAILED") {
      await this.prisma.ledgerTransaction.updateMany({ where: { idempotencyKey: `payout-debit:${id}` }, data: { status: "REVERSED" } });
    }
    return payout;
  }

  private table(section: string, title: string, description: string, columns: { key: string; label: string; kind?: string }[], filterKeys: string[], rows: Record<string, string | number>[]) {
    return { section, title, description, columns, filterKeys, rows };
  }
}
