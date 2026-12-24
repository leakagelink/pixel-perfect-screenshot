import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Req } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Request } from "express";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/auth.decorators";
import { CommunityService } from "../community/community.service";
import { OpportunitiesService } from "../opportunities/opportunities.service";
import { CareerService } from "../career/career.service";
import { AiService } from "../ai/ai.service";
import { MembershipService } from "../membership/membership.service";
import { NotificationsService } from "../notifications/notifications.service";
import { AdminService } from "../admin/admin.service";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { initialsOf } from "../../common/text";
import type { PlanId } from "../membership/entitlements";

@ApiTags("platform")
@Controller()
export class PlatformController {
  constructor(
    private readonly community: CommunityService,
    private readonly opportunities: OpportunitiesService,
    private readonly career: CareerService,
    private readonly ai: AiService,
    private readonly membership: MembershipService,
    private readonly notifications: NotificationsService,
    private readonly admin: AdminService,
    private readonly prisma: PrismaService,
  ) {}

  @Public() @Get("community/posts") posts(@CurrentUser() user?: AuthUser) { return this.community.list(user?.id); }
  @ApiBearerAuth() @Post("community/posts") createPost(@CurrentUser() user: AuthUser, @Body() body: { category: string; body: string }) { return this.community.create(user.id, body.category, body.body); }
  @ApiBearerAuth() @Post("community/posts/:id/like") like(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.toggleLike(user.id, id); }
  @ApiBearerAuth() @Post("community/posts/:id/follow") follow(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.toggleFollow(user.id, id); }
  @ApiBearerAuth() @Post("community/posts/:id/comments") comment(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { body: string }) { return this.community.addComment(user.id, id, body.body); }
  @ApiBearerAuth() @Post("community/posts/:id/report") reportPost(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.report(user.id, id); }

  @Public() @Get("opportunities") opportunitiesList(@CurrentUser() user?: AuthUser) { return this.opportunities.list(user?.id); }
  @Public() @Get("opportunities/:id") opportunity(@Param("id") id: string, @CurrentUser() user?: AuthUser) { return this.opportunities.get(id, user?.id); }
  @ApiBearerAuth() @Post("opportunities") share(@CurrentUser() user: AuthUser, @Body() body: { title: string; kind: string; company: string; city: string; description: string; pay: string }) {
    return this.opportunities.share(user.id, body);
  }
  @ApiBearerAuth() @Post("opportunities/:id/interest") interest(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.opportunities.expressInterest(user.id, id); }

  @ApiBearerAuth() @Get("me/assessments") assessments(@CurrentUser() user: AuthUser) { return this.career.assessments(user.id); }
  @ApiBearerAuth() @Post("me/assessments/:id/submit") submitAssessment(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { answers: number[] }) {
    return this.career.submitAssessment(user.id, id, body.answers ?? []);
  }
  @ApiBearerAuth() @Get("me/career-diagnosis") diagnosis(@CurrentUser() user: AuthUser) { return this.career.diagnosis(user.id); }
  @Public() @Get("salary-benchmarks") salary() { return this.career.salaryBenchmarks(); }
  @ApiBearerAuth() @Get("me/cv-distribution") cv(@CurrentUser() user: AuthUser) { return this.career.cvDistribution(user.id); }
  @ApiBearerAuth() @Post("me/cv-distribution") startCv(@CurrentUser() user: AuthUser) {
    return this.membership.current(user.id).then((sub) => this.career.startCvDistribution(user.id, sub.planId as PlanId));
  }
  @ApiBearerAuth() @Get("me/rejections") rejections(@CurrentUser() user: AuthUser) { return this.career.rejections(user.id); }
  @ApiBearerAuth() @Get("me/passport") passport(@CurrentUser() user: AuthUser) { return this.career.passport(user.id); }
  @Public() @Get("interview-questions") questions() { return this.career.interviewQuestions(); }
  @ApiBearerAuth() @Get("me/activity/weekly") weekly(@CurrentUser() user: AuthUser) { return this.career.weeklyActivity(user.id); }

  @ApiBearerAuth() @Get("me/agent/messages") agentHistory(@CurrentUser() user: AuthUser) { return this.ai.history(user.id); }
  @ApiBearerAuth() @Post("me/agent/messages") agentSend(@CurrentUser() user: AuthUser, @Body() body: { text: string }) {
    return this.membership.current(user.id).then((sub) => this.ai.send(user.id, body.text, sub.planId as PlanId));
  }
  @ApiBearerAuth() @Delete("me/agent/messages") agentClear(@CurrentUser() user: AuthUser) { return this.ai.clear(user.id); }

  @Public() @Get("plans") plans() { return this.membership.plans(); }
  @ApiBearerAuth() @Get("me/subscription") subscription(@CurrentUser() user: AuthUser) { return this.membership.current(user.id); }
  @ApiBearerAuth() @Get("me/invoices") invoices(@CurrentUser() user: AuthUser) { return this.membership.invoices(user.id); }
  @ApiBearerAuth() @Post("subscriptions/checkout") checkout(@CurrentUser() user: AuthUser, @Body() body: { planId: string }) { return this.membership.checkout(user.id, body.planId); }
  @ApiBearerAuth() @Post("subscriptions/play/confirm") confirmPlay(
    @CurrentUser() user: AuthUser,
    @Body() body: { planId: string; productId: string; purchaseToken: string; orderId?: string },
  ) {
    return this.membership.confirmPlayPurchase(user.id, body);
  }
  @ApiBearerAuth() @Post("subscriptions/confirm") confirm(@CurrentUser() user: AuthUser, @Body() body: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
    return this.membership.confirmPayment(user.id, body);
  }
  @ApiBearerAuth() @Post("subscriptions/cancel") cancel(@CurrentUser() user: AuthUser) { return this.membership.cancel(user.id); }
  @Public() @Post("payments/razorpay/webhook") webhook(@Req() req: Request, @Headers("x-razorpay-signature") signature: string, @Body() body: Record<string, unknown>) {
    const raw = JSON.stringify(body);
    return this.membership.handleWebhook(raw, signature ?? "", body as never);
  }

  @ApiBearerAuth() @Get("me/notifications") notificationList(@CurrentUser() user: AuthUser) { return this.notifications.list(user.id); }
  @ApiBearerAuth() @Post("me/notifications/:id/read") read(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.notifications.markRead(user.id, id); }
  @ApiBearerAuth() @Post("me/notifications/read-all") readAll(@CurrentUser() user: AuthUser) { return this.notifications.markAllRead(user.id); }

  @ApiBearerAuth() @Get("me/safety-reports") async safetyReports(@CurrentUser() user: AuthUser) {
    const items = await this.prisma.safetyReport.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    return items.map((item) => ({ id: item.id, type: item.type, subject: item.subject, date: isoDate(item.createdAt), status: item.status === "UNDER_REVIEW" ? "Under review" : item.status === "ACTION_TAKEN" ? "Action taken" : item.status === "CLOSED" ? "Closed" : "Submitted" }));
  }
  @Public() @Get("safety-alerts") alerts() { return this.prisma.scamAlert.findMany(); }
  @ApiBearerAuth() @Post("me/safety-reports") async submitSafety(@CurrentUser() user: AuthUser, @Body() body: { type: string; subject: string }) {
    const item = await this.prisma.safetyReport.create({ data: { userId: user.id, type: body.type, subject: body.subject } });
    return { id: item.id, type: item.type, subject: item.subject, date: isoDate(item.createdAt), status: "Submitted" };
  }

  @ApiBearerAuth() @Roles("EMPLOYER", "CONSULTANCY") @Get("recruitment/candidates") async candidates(@CurrentUser() user: AuthUser) {
    const consultancy = user.role === "CONSULTANCY" || user.roles.includes("CONSULTANCY")
      ? await this.prisma.consultancyProfile.findUnique({ where: { userId: user.id } })
      : null;
    if (consultancy && consultancy.verificationStatus !== "VERIFIED") return [];
    const profiles = await this.prisma.candidateProfile.findMany({
      where: { profileVisible: true },
      include: { user: true, skills: { include: { skill: true } }, education: true },
      take: 100,
    });
    const consents = await this.prisma.consentRecord.findMany({ where: { type: user.role === "CONSULTANCY" ? "CV_CONSULTANCIES" : "CV_EMPLOYERS", granted: true, withdrawnAt: null } });
    const consented = new Set(consents.map((item) => item.userId));
    return profiles.map((profile) => ({
      id: profile.userId,
      name: profile.user.name,
      initials: initialsOf(profile.user.name),
      headline: profile.headline,
      city: profile.city,
      experienceYears: 0,
      education: profile.education[0]?.level ?? profile.educationLevel,
      skills: profile.skills.map((item) => item.skill.name),
      expectedSalary: profile.showSalary ? profile.expectedSalary : 0,
      appliedFor: "",
      stage: "New",
      matchScore: 50,
      cvConsent: consented.has(profile.userId),
      lastActive: isoDate(profile.user.lastLoginAt),
    }));
  }

  @ApiBearerAuth() @Roles("EMPLOYER", "CONSULTANCY") @Patch("recruitment/candidates/:id/stage") async setStage(@Param("id") id: string, @Body() body: { stage: string }) {
    const application = await this.prisma.application.findFirst({ where: { candidateId: id }, orderBy: { updatedAt: "desc" } });
    if (application) {
      const map: Record<string, "SHORTLISTED" | "INTERVIEW_SCHEDULED" | "OFFER_RECEIVED" | "HIRED" | "REJECTED" | "VIEWED"> = {
        Shortlisted: "SHORTLISTED", Interview: "INTERVIEW_SCHEDULED", Offer: "OFFER_RECEIVED", Hired: "HIRED", Rejected: "REJECTED", Screening: "VIEWED",
      };
      const next = map[body.stage];
      if (next) {
        await this.prisma.application.update({ where: { id: application.id }, data: { status: next, history: { create: { fromStatus: application.status, toStatus: next } } } });
      }
    }
    const list = await this.candidates({ id: "", email: "", role: "EMPLOYER", roles: ["EMPLOYER"] });
    return list.find((item) => item.id === id) ?? null;
  }

  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/metrics") metrics() { return this.admin.metrics(); }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/analytics/growth") growth() { return this.admin.growthSeries(); }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/jobs/:id/approve") approveJob(@Param("id") id: string) { return this.admin.approveJob(id); }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/gigs/:id/approve") approveGig(@Param("id") id: string) { return this.admin.approveGig(id); }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/opportunities/:id/approve") approveOpportunity(@Param("id") id: string) { return this.admin.approveOpportunity(id); }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/payouts/:id") processPayout(@Param("id") id: string, @Body() body: { status: "PROCESSING" | "PAID" | "REJECTED" | "FAILED" }) {
    return this.admin.processPayout(id, body.status);
  }
  @ApiBearerAuth() @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/:section") dataset(@Param("section") section: string) { return this.admin.dataset(section); }
}
