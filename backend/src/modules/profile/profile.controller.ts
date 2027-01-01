import { BadRequestException, Body, Controller, Delete, Get, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ConsentType, Prisma } from "@prisma/client";
import { rmSync } from "fs";
import { join } from "path";
import { CurrentUser, type AuthUser } from "../../common/auth.decorators";
import { isoDate } from "../../common/dates";
import { consentsFor, refreshCompletion, replaceSkills, setConsent, storedExtras } from "../../common/profile";
import { ADMIN_ROLES } from "../../common/roles";
import { bool, int, list, oneOf, optionalText, text } from "../../common/validate";
import { PrismaService } from "../../prisma/prisma.service";
import { isPlayReviewPhone } from "../auth/review-login";

const WORK_MODES = ["Any", "On-site", "Hybrid", "Remote", "Work From Home"] as const;
const CONSENTS: Record<string, ConsentType> = { cvEmployers: "CV_EMPLOYERS", cvConsultancies: "CV_CONSULTANCIES", aiProcessing: "AI_PROCESSING" };
const FLAGS = ["profileVisible", "showSalary", "showCityInCommunity", "openToGigs"] as const;

type Input = Record<string, unknown>;

@ApiTags("profile")
@ApiBearerAuth()
@Controller("me")
export class ProfileController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("profile")
  async profile(@CurrentUser() user: AuthUser) {
    const row = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      include: { candidateProfile: true, notificationPrefs: true, jobAlerts: { where: { active: true } } },
    });
    const consents = await consentsFor(this.prisma, user.id);
    const p = row.candidateProfile;
    return {
      name: row.name,
      email: row.email ?? "",
      phone: row.phone ?? "",
      city: p?.city ?? "",
      workMode: p?.preferredWorkMode ?? "Any",
      expectedSalary: p?.expectedSalary ?? 0,
      openToGigs: p?.openToGigs ?? true,
      jobAlerts: row.jobAlerts.length > 0,
      profileVisible: p?.profileVisible ?? true,
      showSalary: p?.showSalary ?? false,
      showCityInCommunity: p?.showCityInCommunity ?? true,
      cvEmployers: consents.CV_EMPLOYERS,
      cvConsultancies: consents.CV_CONSULTANCIES,
      aiProcessing: consents.AI_PROCESSING,
      inAppNotifications: row.notificationPrefs?.inApp ?? true,
    };
  }

  @Patch("profile")
  async update(@CurrentUser() user: AuthUser, @Body() body: Input) {
    const has = (key: string) => body[key] !== undefined;
    const account: Prisma.UserUpdateInput = {};
    if (has("name")) account.name = text(body.name, "Name", { min: 2, max: 80 });
    if (has("email")) {
      const email = optionalText(body.email, "Email", 120).toLowerCase();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new BadRequestException("Enter a valid email address");
      if (email !== (user.email ?? "")) {
        if (email && (await this.prisma.user.findUnique({ where: { email } }))) throw new BadRequestException("This email is used by another account");
        account.email = email || null;
        account.emailVerifiedAt = null;
      }
    }
    const data: Prisma.CandidateProfileUncheckedUpdateInput = {};
    if (has("city")) data.city = optionalText(body.city, "City", 60);
    if (has("workMode")) data.preferredWorkMode = oneOf(body.workMode, WORK_MODES, "Work mode");
    if (has("expectedSalary")) data.expectedSalary = int(body.expectedSalary, "Expected salary", 0, 100_000_000);
    for (const flag of FLAGS) if (has(flag)) data[flag] = bool(body[flag], flag);
    const consents = Object.entries(CONSENTS).filter(([key]) => has(key)).map(([key, type]) => [type, bool(body[key], key)] as const);
    const inApp = has("inAppNotifications") ? bool(body.inAppNotifications, "Notifications") : undefined;
    const alerts = has("jobAlerts") ? bool(body.jobAlerts, "Job alerts") : undefined;

    await this.prisma.$transaction(async (tx) => {
      if (Object.keys(account).length) await tx.user.update({ where: { id: user.id }, data: account });
      let profile = await tx.candidateProfile.findUnique({ where: { userId: user.id } });
      if (Object.keys(data).length) {
        profile = await tx.candidateProfile.upsert({
          where: { userId: user.id },
          update: data,
          create: { ...(data as Prisma.CandidateProfileUncheckedCreateInput), userId: user.id },
        });
        if (has("city")) await refreshCompletion(tx, user.id);
      }
      for (const [type, granted] of consents) await setConsent(tx, user.id, type, granted);
      if (inApp !== undefined) {
        await tx.notificationPreference.upsert({ where: { userId: user.id }, update: { inApp }, create: { userId: user.id, inApp } });
      }
      if (alerts !== undefined || has("city")) {
        const existing = await tx.jobAlert.count({ where: { userId: user.id, active: true } });
        await tx.jobAlert.deleteMany({ where: { userId: user.id } });
        if (alerts ?? existing > 0) {
          if (!profile?.city) throw new BadRequestException("Choose your city before turning on job alerts");
          await tx.jobAlert.create({ data: { userId: user.id, city: profile.city } });
        }
      }
    });
    return this.profile(user);
  }

  @Post("onboarding")
  async onboarding(@CurrentUser() user: AuthUser, @Body() body: Input) {
    const name = text(body.fullName, "Name", { min: 2, max: 80 });
    const qualification = text(body.qualification, "Qualification", { max: 80 });
    const institution = text(body.institute, "Institute", { max: 150 });
    const graduationYear = int(body.passingYear, "Passing year", 1950, 2100);
    const fresher = body.fresher === true;
    const work = fresher ? null : {
      title: text(body.lastRole, "Last role", { max: 100 }),
      company: text(body.lastCompany, "Last company", { max: 120 }),
      years: int(Math.round(Number(body.experienceYears ?? 0)), "Experience", 0, 50),
    };
    const skills = list(body.skills, "Skills", { maxItems: 30 });
    const about = optionalText(body.about, "Summary", 1500);
    const fields = {
      city: text(body.city, "City", { max: 60 }),
      educationLevel: qualification,
      expectedSalary: int(body.expectedSalary, "Expected salary", 0, 100_000_000),
      preferredLocations: list(body.locations, "Locations"),
      preferredJobTypes: list(body.jobTypes, "Job types"),
      preferredWorkMode: oneOf(body.workMode ?? "Any", WORK_MODES, "Work mode"),
      openToGigs: body.openToGigs !== false,
      ...(about ? { about } : {}),
    };

    await this.prisma.$transaction(async (tx) => {
      // The mobile number is the login identity, so onboarding never changes it.
      await tx.user.update({ where: { id: user.id }, data: { name } });
      const profile = await tx.candidateProfile.upsert({ where: { userId: user.id }, update: fields, create: { userId: user.id, ...fields }, include: { passport: true } });
      const profileId = profile.id;
      if (!profile.headline) {
        await tx.candidateProfile.update({ where: { id: profileId }, data: { headline: work ? work.title : `${qualification} · Fresher` } });
      }
      await tx.education.deleteMany({ where: { profileId } });
      await tx.education.create({ data: { profileId, level: qualification, institution, graduationYear } });
      await tx.workExperience.deleteMany({ where: { profileId } });
      if (work) {
        const startDate = new Date();
        startDate.setUTCFullYear(startDate.getUTCFullYear() - work.years);
        await tx.workExperience.create({ data: { profileId, title: work.title, company: work.company, startDate, current: true } });
      }
      const extras = storedExtras(profile.passport?.portfolio);
      if (extras) {
        await tx.careerPassport.update({ where: { profileId }, data: { about: about || profile.about, portfolio: extras.portfolio as unknown as Prisma.InputJsonValue } });
      } else if (about && profile.passport) {
        await tx.careerPassport.update({ where: { profileId }, data: { about } });
      }
      await replaceSkills(tx, profileId, skills);
      await refreshCompletion(tx, user.id);
    }, { timeout: 20_000 });
    return { ok: true };
  }

  @Delete("account")
  async deleteAccount(@CurrentUser() user: AuthUser) {
    if (ADMIN_ROLES.includes(user.role)) throw new BadRequestException("Administrator accounts cannot be deleted here");
    const userId = user.id;
    const row = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { employerProfile: true, consultancyProfile: true, publisherProfile: true } });
    const openPayouts = await this.prisma.payout.count({ where: { wallet: { userId }, status: { in: ["REQUESTED", "PROCESSING"] } } });
    if (openPayouts) throw new BadRequestException("Wait for your pending withdrawal to finish before deleting your account");

    await this.prisma.$transaction(async (tx) => {
      await tx.candidateProfile.deleteMany({ where: { userId } });
      await tx.refreshToken.deleteMany({ where: { userId } });
      await tx.savedJob.deleteMany({ where: { userId } });
      await tx.jobAlert.deleteMany({ where: { userId } });
      await tx.aiSession.deleteMany({ where: { userId } });
      await tx.aiUsage.deleteMany({ where: { userId } });
      await tx.assessmentAttempt.deleteMany({ where: { userId } });
      await tx.interviewSession.deleteMany({ where: { userId } });
      await tx.notification.deleteMany({ where: { userId } });
      await tx.notificationPreference.deleteMany({ where: { userId } });
      await tx.consentRecord.deleteMany({ where: { userId } });
      await tx.bankAccount.deleteMany({ where: { userId } });
      await tx.supportTicket.deleteMany({ where: { userId } });
      await tx.communityLike.deleteMany({ where: { userId } });
      await tx.communityComment.deleteMany({ where: { authorId: userId } });
      await tx.communityPost.deleteMany({ where: { authorId: userId } });
      await tx.follow.deleteMany({ where: { OR: [{ followerId: userId }, { followeeId: userId }] } });
      await tx.application.deleteMany({ where: { candidateId: userId } });
      await tx.opportunityInterest.deleteMany({ where: { candidateId: userId } });
      await tx.opportunity.updateMany({ where: { sharedById: userId }, data: { status: "EXPIRED" } });
      await tx.recruiterOutreach.deleteMany({ where: { candidateId: userId } });
      await tx.recruiterNote.deleteMany({ where: { candidateId: userId } });
      await tx.cvDistributionCampaign.deleteMany({ where: { candidateId: userId } });
      await tx.taskAssignment.updateMany({ where: { workerId: userId, status: { in: ["ACTIVE", "SUBMITTED", "UNDER_REVIEW"] } }, data: { status: "CANCELLED" } });
      await tx.analyticsEvent.deleteMany({ where: { userId } });
      await tx.storedFile.deleteMany({ where: { ownerId: userId } });
      await tx.payout.updateMany({ where: { wallet: { userId } }, data: { method: "Removed" } });
      await tx.ledgerTransaction.updateMany({ where: { wallet: { userId }, type: "DEBIT" }, data: { source: "Removed" } });
      if (row.phone) await tx.otpChallenge.deleteMany({ where: { phone: row.phone } });
      if (row.employerProfile) {
        await tx.job.updateMany({ where: { companyId: row.employerProfile.companyId, status: { in: ["PUBLISHED", "PENDING_APPROVAL", "DRAFT"] } }, data: { status: "CLOSED" } });
        await tx.employerProfile.delete({ where: { userId } });
      }
      if (row.consultancyProfile) {
        await tx.recruiterOutreach.deleteMany({ where: { channel: `consultancy:${row.consultancyProfile.id}` } });
        await tx.platformSetting.deleteMany({ where: { key: { endsWith: `:${row.consultancyProfile.id}` } } });
        await tx.consultancyProfile.delete({ where: { userId } });
      }
      if (row.publisherProfile) {
        await tx.gig.updateMany({ where: { publisherId: row.publisherProfile.id, status: { in: ["PUBLISHED", "PENDING_APPROVAL", "DRAFT"] } }, data: { status: "CANCELLED" } });
        await tx.publisherProfile.update({ where: { userId }, data: { displayName: "Deleted user" } });
      }
      await tx.user.update({
        where: { id: userId },
        data: {
          status: "DELETED", deletedAt: new Date(), name: "Deleted user", email: null, googleId: null, passwordHash: null,
          // The shared review number stays attached so the next review sign-in can reuse it.
          phone: row.phone && isPlayReviewPhone(row.phone) ? row.phone : null,
        },
      });
    }, { timeout: 30_000 });
    rmSync(join(process.env.FILE_STORAGE_DIR ?? join(process.cwd(), "storage"), "resumes", userId), { recursive: true, force: true });
    return { ok: true };
  }

  @Get("support")
  async tickets(@CurrentUser() user: AuthUser) {
    const items = await this.prisma.supportTicket.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
    return items.map((item) => ({ id: item.id, topic: item.topic, body: item.body, status: item.status, date: isoDate(item.createdAt) }));
  }

  @Post("support")
  async support(@CurrentUser() user: AuthUser, @Body() body: Input) {
    const topic = text(body.topic, "Topic", { min: 2, max: 100 });
    const message = text(body.body, "Message", { min: 10, max: 2000 });
    const open = await this.prisma.supportTicket.count({ where: { userId: user.id, status: "Open" } });
    if (open >= 5) throw new BadRequestException("You already have 5 open requests. Please wait for a reply.");
    const item = await this.prisma.supportTicket.create({ data: { userId: user.id, topic, body: message } });
    return { id: item.id, topic: item.topic, body: item.body, status: item.status, date: isoDate(item.createdAt) };
  }
}
