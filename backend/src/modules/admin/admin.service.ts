import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isAllowedGig, isAllowedJob, isAllowedOpportunity, LISTING_POLICY_MESSAGE } from "../../common/listing-policy";
import { isoDate, recentMonths } from "../../common/dates";
import { optionalText, text } from "../../common/validate";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { walletBalances } from "../wallet/ledger.rules";

const col = (key: string, label: string, kind: "text" | "status" | "inr" | "date" = "text", detailOnly = false) => ({ key, label, kind, ...(detailOnly ? { detailOnly: true } : {}) });
const action = (id: string, label: string, when: string[], extra: { destructive?: boolean; needsNote?: boolean } = {}) => ({ id, label, when, ...extra });

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly audit: AuditService,
  ) {}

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
    const months = recentMonths(6);
    const [users, memberships] = await Promise.all([
      this.prisma.user.findMany({ select: { createdAt: true } }),
      this.prisma.membership.findMany({ where: { status: "ACTIVE", planId: { not: "free" } }, select: { startedOn: true } }),
    ]);
    return months.map((month) => ({
      label: month.label,
      value: users.filter((user) => isoDate(user.createdAt).startsWith(month.key)).length,
      secondary: memberships.filter((item) => item.startedOn && isoDate(item.startedOn).startsWith(month.key)).length,
    }));
  }

  async dataset(section: string) {
    switch (section) {
      case "candidates":
        return this.table(section, "Candidates", "Job seeker accounts and their profile status.", [col("name", "Name"), col("city", "City"), col("plan", "Plan"), col("status", "Status", "status"), col("joined", "Joined", "date"), col("phone", "Phone", "text", true)], ["status", "plan", "city"],
          (await this.prisma.user.findMany({ where: { primaryRole: "CANDIDATE", deletedAt: null }, include: { candidateProfile: true, memberships: { where: { status: "ACTIVE" }, take: 1 } } })).map((user) => ({
            id: user.id, name: user.name, city: user.candidateProfile?.city ?? "", plan: user.memberships[0]?.planId ?? "free", status: user.status, joined: isoDate(user.createdAt), phone: user.phone ?? "",
          })),
          [action("suspend", "Suspend", ["ACTIVE"], { destructive: true }), action("restore", "Restore", ["SUSPENDED"])]);
      case "employers":
        return this.table(section, "Employers", "Employer accounts and verification state.", [col("name", "Company"), col("industry", "Industry"), col("city", "City"), col("jobs", "Jobs"), col("status", "Verification", "status")], ["status", "industry"],
          (await this.prisma.employerProfile.findMany({ include: { company: { include: { jobs: true } } } })).map((item) => ({
            id: item.id, name: item.company.name, industry: item.company.industry, city: item.company.city, jobs: item.company.jobs.length, status: item.verificationStatus,
          })),
          [action("verify", "Verify", ["PENDING", "UNVERIFIED", "REJECTED"]), action("reject", "Reject", ["PENDING", "UNVERIFIED", "VERIFIED"], { destructive: true, needsNote: true })]);
      case "consultancies":
        return this.table(section, "Consultancies", "Recruitment partners on the network.", [col("name", "Consultancy"), col("city", "City"), col("about", "About", "text", true), col("status", "Verification", "status")], ["status", "city"],
          (await this.prisma.consultancyProfile.findMany()).map((item) => ({ id: item.id, name: item.name, city: item.city, about: item.about, status: item.verificationStatus })),
          [action("verify", "Verify", ["PENDING", "UNVERIFIED", "REJECTED"]), action("reject", "Reject", ["PENDING", "UNVERIFIED", "VERIFIED"], { destructive: true, needsNote: true })]);
      case "jobs":
        return this.table(section, "Jobs", "All job postings across employers.", [col("title", "Job"), col("company", "Company"), col("city", "City"), col("type", "Type"), col("status", "Status", "status"), col("posted", "Posted", "date")], ["status", "type", "city"],
          (await this.prisma.job.findMany({ include: { company: true } })).map((job) => ({ id: job.id, title: job.title, company: job.company.name, city: job.city, type: job.type, status: job.status, posted: isoDate(job.postedOn) })),
          [action("approve", "Approve", ["PENDING_APPROVAL", "DRAFT", "FLAGGED"]), action("reject", "Reject", ["PENDING_APPROVAL", "PUBLISHED"], { destructive: true, needsNote: true }), action("close", "Close", ["PUBLISHED"])]);
      case "applications":
        return this.table(section, "Applications", "Applications moving through employer pipelines.", [col("candidate", "Candidate"), col("job", "Job"), col("company", "Company"), col("status", "Status", "status"), col("applied", "Applied", "date")], ["status"],
          (await this.prisma.application.findMany({ include: { candidate: true, job: { include: { company: true } } } })).map((item) => ({
            id: item.id, candidate: item.candidate.name, job: item.job.title, company: item.job.company.name, status: item.status, applied: isoDate(item.appliedOn),
          })));
      case "opportunities":
        return this.table(section, "Opportunities", "Posts on the Opportunity Exchange.", [col("title", "Opportunity"), col("kind", "Category"), col("company", "Company"), col("status", "Status", "status"), col("posted", "Posted", "date")], ["status", "kind"],
          (await this.prisma.opportunity.findMany()).map((item) => ({ id: item.id, title: item.title, kind: item.kind, company: item.company, status: item.status, posted: isoDate(item.createdAt) })),
          [action("approve", "Approve", ["UNDER_REVIEW", "SUBMITTED"]), action("reject", "Reject", ["UNDER_REVIEW", "SUBMITTED", "PUBLISHED"], { destructive: true, needsNote: true })]);
      case "gigs":
        return this.table(section, "Gigs", "Local, digital and student gigs.", [col("title", "Gig"), col("publisher", "Publisher"), col("city", "Location"), col("pay", "Pay", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.gig.findMany({ where: { group: { not: "Microtasks" } }, include: { publisher: true } })).map((item) => ({ id: item.id, title: item.title, publisher: item.publisher.displayName, city: item.city, pay: item.pay, status: item.status })),
          [action("approve", "Approve", ["PENDING_APPROVAL", "DRAFT", "FLAGGED"]), action("reject", "Reject", ["PENDING_APPROVAL", "PUBLISHED"], { destructive: true, needsNote: true })]);
      case "microtasks":
        return this.table(section, "Microtasks", "Small online tasks published on the marketplace.", [col("title", "Task"), col("publisher", "Publisher"), col("slots", "Slots"), col("pay", "Pay", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.gig.findMany({ where: { group: "Microtasks" }, include: { publisher: true } })).map((item) => ({ id: item.id, title: item.title, publisher: item.publisher.displayName, slots: item.slots, pay: item.pay, status: item.status })),
          [action("approve", "Approve", ["PENDING_APPROVAL", "DRAFT", "FLAGGED"]), action("reject", "Reject", ["PENDING_APPROVAL", "PUBLISHED"], { destructive: true, needsNote: true })]);
      case "task-submissions":
        return this.table(section, "Task Submissions", "Work submitted by gig workers.", [col("worker", "Worker"), col("task", "Task"), col("pay", "Pay", "inr"), col("status", "Status", "status"), col("date", "Submitted", "date")], ["status"],
          (await this.prisma.taskSubmission.findMany({ include: { assignment: { include: { gig: true } } } })).map((item) => ({ id: item.id, worker: item.assignment.workerId, task: item.assignment.gig.title, pay: item.assignment.gig.pay, status: item.status, date: isoDate(item.createdAt) })));
      case "wallet":
        return this.table(section, "Wallet", "Worker wallet balances.", [col("user", "User"), col("available", "Available", "inr"), col("pending", "Pending", "inr"), col("earned", "Total earned", "inr"), col("status", "Status", "status")], ["status"],
          (await this.prisma.wallet.findMany({ include: { user: true, ledger: true } })).map((wallet) => {
            const balances = walletBalances(wallet.ledger);
            return { id: wallet.id, user: wallet.user.name, available: balances.available, pending: balances.pending, earned: balances.totalEarned, status: wallet.user.status };
          }));
      case "payouts":
        return this.table(section, "Payouts", "Withdrawal requests awaiting processing.", [col("user", "User"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("requested", "Requested", "date")], ["status", "method"],
          (await this.prisma.payout.findMany({ include: { wallet: { include: { user: true } } } })).map((item) => ({ id: item.id, user: item.wallet.user.name, amount: item.amountPaise / 100, method: item.method, status: item.status, requested: isoDate(item.requestedAt) })),
          [action("process", "Mark processing", ["REQUESTED"]), action("paid", "Mark paid", ["REQUESTED", "PROCESSING"]), action("reject", "Reject", ["REQUESTED", "PROCESSING"], { destructive: true, needsNote: true })]);
      case "payments":
        return this.table(section, "Payments", "Membership payments and refunds.", [col("user", "User"), col("plan", "Plan"), col("amount", "Amount", "inr"), col("method", "Method"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "plan"],
          (await this.prisma.invoice.findMany({ include: { user: true } })).map((item) => ({ id: item.id, user: item.user.name, plan: item.planName, amount: item.amountInr, method: item.method, status: item.status, date: isoDate(item.issuedAt) })));
      case "community":
        return this.table(section, "Community", "Posts and moderation queue.", [col("author", "Author"), col("category", "Category"), col("body", "Post", "text", true), col("likes", "Likes"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "category"],
          (await this.prisma.communityPost.findMany({ include: { author: true, likes: true } })).map((item) => ({ id: item.id, author: item.author.name, category: item.category, body: item.body, likes: item.likes.length, status: item.moderation, date: isoDate(item.createdAt) })),
          [action("publish", "Publish", ["Under review", "Removed"]), action("remove", "Remove", ["Published", "Under review"], { destructive: true })]);
      case "reports":
        return this.table(section, "Reports", "Fake job, scam and content reports from users.", [col("reporter", "Reported by"), col("type", "Type"), col("subject", "Subject"), col("status", "Status", "status"), col("date", "Date", "date")], ["status", "type"],
          (await this.prisma.safetyReport.findMany({ include: { user: true } })).map((item) => ({ id: item.id, reporter: item.user.name, type: item.type, subject: item.subject, status: item.status, date: isoDate(item.createdAt) })),
          [action("review", "Mark under review", ["SUBMITTED"]), action("close", "Close", ["SUBMITTED", "UNDER_REVIEW", "ACTION_TAKEN"])]);
      case "support":
        return this.table(section, "Support", "Help requests from users.", [col("user", "User"), col("topic", "Topic"), col("body", "Message", "text", true), col("priority", "Priority", "status"), col("status", "Status", "status"), col("date", "Opened", "date")], ["status", "priority"],
          (await this.prisma.supportTicket.findMany({ include: { user: true } })).map((item) => ({ id: item.id, user: item.user.name, topic: item.topic, body: item.body, priority: item.priority, status: item.status, date: isoDate(item.createdAt) })),
          [action("reply", "Reply and close", ["Open"], { needsNote: true })]);
      case "notifications":
        return this.table(section, "Notifications", "Recent in-app notifications.", [col("title", "Title"), col("audience", "Audience"), col("channel", "Channel"), col("status", "Status", "status"), col("date", "Date", "date")], ["status"],
          (await this.prisma.notification.findMany({ take: 100, orderBy: { createdAt: "desc" } })).map((item) => ({ id: item.id, title: item.title, audience: item.userId, channel: "In-app", status: item.read ? "Read" : "Sent", date: isoDate(item.createdAt) })));
      case "ai":
        return this.table(section, "AI Usage", "Career agent messages recorded today and earlier.", [col("user", "User"), col("provider", "Provider"), col("model", "Model"), col("tokens", "Tokens"), col("date", "Date", "date")], ["provider"],
          (await this.prisma.aiUsage.findMany({ orderBy: { createdAt: "desc" }, take: 200 })).map((item) => ({ id: item.id, user: item.userId, provider: item.provider, model: item.model, tokens: item.tokensIn + item.tokensOut, date: isoDate(item.createdAt) })));
      case "admin-team":
        return this.table(section, "Admin Team", "Administrator accounts and their access level.", [col("name", "Name"), col("role", "Role"), col("access", "Access areas"), col("status", "Status", "status"), col("lastActive", "Last active", "date")], ["status", "role"],
          (await this.prisma.user.findMany({ where: { primaryRole: { in: ["ADMIN", "SUPER_ADMIN", "MODERATOR"] } } })).map((item) => ({ id: item.id, name: item.name, role: item.primaryRole, access: item.primaryRole === "SUPER_ADMIN" ? "Everything" : "Operations", status: item.status, lastActive: isoDate(item.lastLoginAt) })));
      case "audit-log":
        return this.table(section, "Audit Log", "Sensitive actions taken by administrators.", [col("admin", "Admin"), col("action", "Action"), col("target", "Target"), col("status", "Result", "status"), col("date", "Date", "date")], ["status"],
          (await this.prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 200 })).map((item) => ({ id: item.id, admin: item.actor?.name ?? "System", action: item.action, target: item.target, status: item.result, date: isoDate(item.createdAt) })));
      case "disputes":
        return this.table(section, "Disputes", "Gig disputes waiting for a decision.", [col("task", "Task"), col("reason", "Reason"), col("status", "Status", "status"), col("date", "Opened", "date")], ["status"],
          (await this.prisma.dispute.findMany({ include: { assignment: { include: { gig: true } } }, orderBy: { createdAt: "desc" } })).map((item) => ({
            id: item.id, task: item.assignment.gig.title, reason: item.reason, status: item.status, date: isoDate(item.createdAt),
          })),
          [action("uphold", "Pay the worker", ["Open"]), action("dismiss", "Dismiss", ["Open"], { destructive: true, needsNote: true })]);
      default:
        return null;
    }
  }

  async act(actorId: string, section: string, id: string, actionId: string, noteValue: unknown) {
    const note = optionalText(noteValue, "Note", 1000);
    switch (`${section}:${actionId}`) {
      case "jobs:approve": return this.approveJobAs(actorId, id);
      case "jobs:reject": return this.rejectJob(actorId, id, note);
      case "jobs:close": return this.closeJob(actorId, id);
      case "gigs:approve":
      case "microtasks:approve": return this.approveGigAs(actorId, id);
      case "gigs:reject":
      case "microtasks:reject": return this.rejectGig(actorId, id, note);
      case "opportunities:approve": return this.approveOpportunityAs(actorId, id);
      case "opportunities:reject": return this.rejectOpportunity(actorId, id, note);
      case "employers:verify": return this.verifyEmployer(actorId, id, true, note);
      case "employers:reject": return this.verifyEmployer(actorId, id, false, note);
      case "consultancies:verify": return this.verifyConsultancy(actorId, id, true, note);
      case "consultancies:reject": return this.verifyConsultancy(actorId, id, false, note);
      case "payouts:process": return this.processPayoutAs(actorId, id, "PROCESSING");
      case "payouts:paid": return this.processPayoutAs(actorId, id, "PAID");
      case "payouts:reject": return this.processPayoutAs(actorId, id, "REJECTED", note);
      case "candidates:suspend": return this.setUserStatus(actorId, id, "SUSPENDED");
      case "candidates:restore": return this.setUserStatus(actorId, id, "ACTIVE");
      case "community:publish": return this.setPost(actorId, id, "Published");
      case "community:remove": return this.setPost(actorId, id, "Removed");
      case "reports:review": return this.setReport(actorId, id, "UNDER_REVIEW");
      case "reports:close": return this.setReport(actorId, id, "CLOSED");
      case "support:reply": return this.replySupport(actorId, id, note);
      case "disputes:uphold": return this.resolveDispute(actorId, id, true, note);
      case "disputes:dismiss": return this.resolveDispute(actorId, id, false, note);
      default: throw new BadRequestException("This action is not available");
    }
  }

  async approveJob(id: string) {
    return this.approveJobAs(null, id);
  }

  async approveGig(id: string) {
    return this.approveGigAs(null, id);
  }

  async approveOpportunity(id: string) {
    return this.approveOpportunityAs(null, id);
  }

  async processPayout(id: string, status: "PROCESSING" | "PAID" | "REJECTED" | "FAILED") {
    return this.processPayoutAs(null, id, status);
  }

  private async approveJobAs(actorId: string | null, id: string) {
    const job = await this.prisma.job.findUnique({ where: { id }, include: { company: true } });
    if (!job) throw new NotFoundException("Job not found");
    if (!isAllowedJob(job)) throw new BadRequestException(LISTING_POLICY_MESSAGE);
    const updated = await this.prisma.job.update({ where: { id }, data: { status: "PUBLISHED" } });
    const alerts = await this.prisma.jobAlert.findMany({ where: { active: true, city: { equals: job.city, mode: "insensitive" } } });
    for (const alert of alerts) {
      await this.notifications.notify(alert.userId, "Job Alerts", "New job in your city", `${job.title} at ${job.company.name} is open in ${job.city}.`);
    }
    if (job.postedById) await this.notifications.notify(job.postedById, "Application Updates", "Job published", `${job.title} is now live.`);
    await this.audit.record(actorId, "admin.job.approve", id);
    return updated;
  }

  private async rejectJob(actorId: string, id: string, note: string) {
    const job = await this.prisma.job.update({ where: { id }, data: { status: "FLAGGED" } });
    if (job.postedById) await this.notifications.notify(job.postedById, "Application Updates", "Job not approved", note || `${job.title} was not approved.`);
    await this.audit.record(actorId, "admin.job.reject", id, { note });
    return job;
  }

  private async closeJob(actorId: string, id: string) {
    const job = await this.prisma.job.update({ where: { id }, data: { status: "CLOSED" } });
    await this.audit.record(actorId, "admin.job.close", id);
    return job;
  }

  private async approveGigAs(actorId: string | null, id: string) {
    const gig = await this.prisma.gig.findUnique({ where: { id }, include: { publisher: true } });
    if (!gig) throw new NotFoundException("Gig not found");
    if (!isAllowedGig(gig)) throw new BadRequestException(LISTING_POLICY_MESSAGE);
    const updated = await this.prisma.gig.update({ where: { id }, data: { status: "PUBLISHED" } });
    await this.notifications.notify(gig.publisher.userId, "Task Approvals", "Gig published", `${gig.title} is now live.`);
    await this.audit.record(actorId, "admin.gig.approve", id);
    return updated;
  }

  private async rejectGig(actorId: string, id: string, note: string) {
    const gig = await this.prisma.gig.update({ where: { id }, data: { status: "FLAGGED" }, include: { publisher: true } });
    await this.notifications.notify(gig.publisher.userId, "Task Approvals", "Gig not approved", note || `${gig.title} was not approved.`);
    await this.audit.record(actorId, "admin.gig.reject", id, { note });
    return gig;
  }

  private async approveOpportunityAs(actorId: string | null, id: string) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity) throw new NotFoundException("Opportunity not found");
    if (!isAllowedOpportunity(opportunity)) throw new BadRequestException(LISTING_POLICY_MESSAGE);
    const updated = await this.prisma.opportunity.update({ where: { id }, data: { status: "PUBLISHED", verified: true, employerAuthorized: true } });
    await this.notifications.notify(opportunity.sharedById, "Application Updates", "Opportunity published", `${opportunity.title} is now live.`);
    await this.audit.record(actorId, "admin.opportunity.approve", id);
    return updated;
  }

  private async rejectOpportunity(actorId: string, id: string, note: string) {
    const opportunity = await this.prisma.opportunity.update({ where: { id }, data: { status: "REJECTED" } });
    await this.notifications.notify(opportunity.sharedById, "Application Updates", "Opportunity not approved", note || `${opportunity.title} was not approved.`);
    await this.audit.record(actorId, "admin.opportunity.reject", id, { note });
    return opportunity;
  }

  private async verifyEmployer(actorId: string, id: string, ok: boolean, note: string) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { id } });
    if (!employer) throw new NotFoundException("Employer not found");
    await this.prisma.employerProfile.update({ where: { id }, data: { verificationStatus: ok ? "VERIFIED" : "REJECTED" } });
    await this.prisma.company.update({ where: { id: employer.companyId }, data: { verified: ok } });
    await this.notifications.notify(employer.userId, "Support", ok ? "Company verified" : "Company verification rejected", note || (ok ? "Your company is now verified." : "Your company verification was rejected."));
    await this.audit.record(actorId, ok ? "admin.employer.verify" : "admin.employer.reject", id, { note });
    return { ok: true };
  }

  private async verifyConsultancy(actorId: string, id: string, ok: boolean, note: string) {
    const consultancy = await this.prisma.consultancyProfile.findUnique({ where: { id } });
    if (!consultancy) throw new NotFoundException("Consultancy not found");
    await this.prisma.consultancyProfile.update({ where: { id }, data: { verificationStatus: ok ? "VERIFIED" : "REJECTED" } });
    await this.notifications.notify(consultancy.userId, "Support", ok ? "Consultancy verified" : "Consultancy verification rejected", note || (ok ? "Your consultancy is now verified." : "Your consultancy verification was rejected."));
    await this.audit.record(actorId, ok ? "admin.consultancy.verify" : "admin.consultancy.reject", id, { note });
    return { ok: true };
  }

  private async processPayoutAs(actorId: string | null, id: string, status: "PROCESSING" | "PAID" | "REJECTED" | "FAILED", note = "") {
    const payout = await this.prisma.payout.findUnique({ where: { id }, include: { wallet: true } });
    if (!payout) throw new NotFoundException("Payout not found");
    if (payout.status === "PAID" || payout.status === "REJECTED") throw new BadRequestException("This payout is already closed");
    const updated = await this.prisma.payout.update({ where: { id }, data: { status, processedAt: new Date(), failureReason: note || null } });
    if (status === "PAID") {
      await this.prisma.ledgerTransaction.updateMany({ where: { idempotencyKey: `payout-debit:${id}` }, data: { status: "COMPLETED" } });
      await this.notifications.notify(payout.wallet.userId, "Payments", "Withdrawal paid", "Your withdrawal has been marked as paid.");
    }
    if (status === "REJECTED" || status === "FAILED") {
      await this.prisma.ledgerTransaction.updateMany({ where: { idempotencyKey: `payout-debit:${id}` }, data: { status: "REVERSED" } });
      await this.notifications.notify(payout.wallet.userId, "Payments", "Withdrawal rejected", note || "Your withdrawal was rejected and the amount is available again.");
    }
    await this.audit.record(actorId, `admin.payout.${status.toLowerCase()}`, id, { note });
    return updated;
  }

  private async setUserStatus(actorId: string, id: string, status: "SUSPENDED" | "ACTIVE") {
    const user = await this.prisma.user.update({ where: { id }, data: { status } });
    if (status === "SUSPENDED") await this.prisma.refreshToken.deleteMany({ where: { userId: id } });
    await this.audit.record(actorId, `admin.user.${status.toLowerCase()}`, id);
    return user;
  }

  private async setPost(actorId: string, id: string, moderation: string) {
    const post = await this.prisma.communityPost.update({ where: { id }, data: { moderation } });
    await this.audit.record(actorId, "admin.community.moderate", id, { moderation });
    return post;
  }

  private async setReport(actorId: string, id: string, status: "UNDER_REVIEW" | "CLOSED") {
    const report = await this.prisma.safetyReport.update({ where: { id }, data: { status } });
    await this.audit.record(actorId, "admin.report.update", id, { status });
    return report;
  }

  private async replySupport(actorId: string, id: string, note: string) {
    const reply = text(note, "Reply", { min: 4, max: 1000 });
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException("Ticket not found");
    await this.prisma.supportTicket.update({ where: { id }, data: { status: "Closed", body: `${ticket.body}\n\nNearKaam reply: ${reply}` } });
    await this.notifications.notify(ticket.userId, "Support", "Support reply", reply);
    await this.audit.record(actorId, "admin.support.reply", id);
    return { ok: true };
  }

  private async resolveDispute(actorId: string, id: string, payWorker: boolean, note: string) {
    const dispute = await this.prisma.dispute.findUnique({ where: { id }, include: { assignment: { include: { gig: true } } } });
    if (!dispute || dispute.status !== "Open") throw new NotFoundException("Dispute not found");
    await this.prisma.dispute.update({ where: { id }, data: { status: payWorker ? "Resolved" : "Dismissed", resolution: note || (payWorker ? "Paid to worker" : "Dismissed") } });
    if (payWorker) {
      await this.prisma.taskAssignment.update({ where: { id: dispute.assignmentId }, data: { status: "APPROVED" } });
      const wallet = await this.prisma.wallet.upsert({ where: { userId: dispute.assignment.workerId }, update: {}, create: { userId: dispute.assignment.workerId } });
      await this.prisma.ledgerTransaction.upsert({
        where: { idempotencyKey: `task-credit:${dispute.assignmentId}` },
        update: {},
        create: {
          walletId: wallet.id,
          type: "CREDIT",
          amountPaise: Math.round(dispute.assignment.gig.pay * 100),
          status: "COMPLETED",
          title: dispute.assignment.gig.title,
          source: "Dispute resolved",
          idempotencyKey: `task-credit:${dispute.assignmentId}`,
        },
      });
      await this.notifications.notify(dispute.assignment.workerId, "Payments", "Dispute resolved", `${dispute.assignment.gig.title} earnings were credited.`);
    } else {
      await this.prisma.taskAssignment.update({ where: { id: dispute.assignmentId }, data: { status: "REJECTED", feedback: note || "Dispute dismissed" } });
      await this.notifications.notify(dispute.assignment.workerId, "Task Approvals", "Dispute closed", note || "Your dispute was closed.");
    }
    await this.audit.record(actorId, payWorker ? "admin.dispute.uphold" : "admin.dispute.dismiss", id, { note });
    return { ok: true };
  }

  private table(section: string, title: string, description: string, columns: { key: string; label: string; kind?: string; detailOnly?: boolean }[], filterKeys: string[], rows: Record<string, string | number>[], actions: { id: string; label: string; when: string[]; destructive?: boolean; needsNote?: boolean }[] = []) {
    return { section, title, description, columns, filterKeys, rows, actions };
  }
}
