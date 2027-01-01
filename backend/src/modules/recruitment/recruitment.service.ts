import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ApplicationStatus, Prisma, UserRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { fromIst, isoDate, istTime } from "../../common/dates";
import { consentingUsers, consentsFor, experienceYears, PROFILE_INCLUDE, toPassport } from "../../common/profile";
import { initialsOf } from "../../common/text";
import { oneOf, optionalText, text } from "../../common/validate";
import { NotificationsService } from "../notifications/notifications.service";
import { matchScore } from "../jobs/matching";

const STAGES = ["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"] as const;
type Stage = (typeof STAGES)[number];
const MODES = ["Video", "Phone", "In person"] as const;

const STAGE_FROM_APP: Record<ApplicationStatus, Stage> = {
  SAVED: "New",
  APPLIED: "New",
  RECEIVED: "New",
  VIEWED: "Screening",
  SHORTLISTED: "Shortlisted",
  INTERVIEW_SCHEDULED: "Interview",
  INTERVIEW_COMPLETED: "Interview",
  SELECTED: "Offer",
  OFFER_RECEIVED: "Offer",
  HIRED: "Hired",
  REJECTED: "Rejected",
  WITHDRAWN: "Rejected",
};

const APP_FROM_STAGE: Record<Stage, ApplicationStatus> = {
  New: "RECEIVED",
  Screening: "VIEWED",
  Shortlisted: "SHORTLISTED",
  Interview: "INTERVIEW_SCHEDULED",
  Offer: "OFFER_RECEIVED",
  Hired: "HIRED",
  Rejected: "REJECTED",
};

interface StoredInterview {
  id: string;
  candidateId: string;
  candidate: string;
  jobTitle: string;
  company: string;
  date: string;
  time: string;
  mode: (typeof MODES)[number];
  round: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}

@Injectable()
export class RecruitmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async candidates(userId: string, role: UserRole) {
    if (role === "EMPLOYER") return this.employerCandidates(userId);
    if (role === "CONSULTANCY") return this.consultancyCandidates(userId);
    throw new ForbiddenException("This workspace is for employers and consultancies");
  }

  async setStage(userId: string, role: UserRole, candidateId: string, stageValue: unknown, feedbackValue: unknown) {
    const stage = oneOf(stageValue, STAGES, "Stage");
    const feedback = optionalText(feedbackValue, "Feedback", 1000);
    if (role === "EMPLOYER") {
      const application = await this.employerApplication(userId, candidateId);
      const next = APP_FROM_STAGE[stage];
      await this.prisma.application.update({
        where: { id: application.id },
        data: {
          status: next,
          history: { create: { fromStatus: application.status, toStatus: next, note: feedback, actorId: userId } },
        },
      });
      await this.notifications.notify(application.candidateId, "Application Updates", "Application update", `Your application for ${application.job.title} is now ${stage}.`);
      return (await this.employerCandidates(userId)).find((item) => item.id === candidateId);
    }
    const consultancy = await this.requireConsultancy(userId);
    await this.requireVisibleCandidate(candidateId);
    const channel = `consultancy:${consultancy.id}`;
    const existing = await this.prisma.recruiterOutreach.findFirst({ where: { candidateId, channel } });
    if (existing) await this.prisma.recruiterOutreach.update({ where: { id: existing.id }, data: { status: stage, target: consultancy.name } });
    else await this.prisma.recruiterOutreach.create({ data: { candidateId, channel, target: consultancy.name, status: stage } });
    if (feedback) {
      await this.prisma.recruiterNote.create({ data: { consultancyId: consultancy.id, candidateId, body: feedback } });
    }
    return (await this.consultancyCandidates(userId)).find((item) => item.id === candidateId);
  }

  async resume(userId: string, role: UserRole, candidateId: string) {
    if (role === "EMPLOYER") {
      const application = await this.employerApplication(userId, candidateId);
      const profile = await this.prisma.candidateProfile.findUnique({ where: { id: candidateId }, include: { ...PROFILE_INCLUDE, user: true } });
      if (!profile) throw new NotFoundException("Candidate not found");
      return {
        resume: toPassport(profile.user.name, profile),
        coverNote: application.coverNote,
        phone: profile.user.phone ?? "",
        email: profile.user.email ?? "",
      };
    }
    const consultancy = await this.requireConsultancy(userId);
    if (consultancy.verificationStatus !== "VERIFIED") throw new ForbiddenException("Your consultancy must be verified before CVs can be opened");
    const profile = await this.prisma.candidateProfile.findUnique({ where: { id: candidateId }, include: { ...PROFILE_INCLUDE, user: true } });
    if (!profile || !profile.profileVisible) throw new NotFoundException("Candidate not found");
    const consents = await consentsFor(this.prisma, profile.userId);
    if (!consents.CV_CONSULTANCIES) throw new ForbiddenException("This candidate has not agreed to share their CV with consultancies");
    return {
      resume: toPassport(profile.user.name, profile),
      coverNote: "",
      phone: profile.user.phone ?? "",
      email: profile.user.email ?? "",
    };
  }

  async interviews(userId: string, role: UserRole) {
    if (role === "EMPLOYER") {
      const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
      if (!employer) return [];
      const items = await this.prisma.interview.findMany({
        where: { job: { companyId: employer.companyId } },
        include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
        orderBy: { scheduledAt: "asc" },
      });
      return items.map((item) => this.toInterview(item));
    }
    const consultancy = await this.requireConsultancy(userId);
    return this.readConsultancyInterviews(consultancy.id);
  }

  async scheduleInterview(userId: string, role: UserRole, input: Record<string, unknown>) {
    const candidateId = text(input.candidateId, "Candidate", { max: 80 });
    const date = text(input.date, "Date", { max: 10 });
    const time = text(input.time, "Time", { max: 5 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new BadRequestException("Choose a valid date and time");
    const scheduledAt = fromIst(date, time);
    if (scheduledAt.getTime() < Date.now() - 60_000) throw new BadRequestException("Choose a time in the future");
    const mode = oneOf(input.mode ?? "Video", MODES, "Interview mode");
    const round = text(input.round ?? "Interview", "Round", { min: 2, max: 80 });

    if (role === "EMPLOYER") {
      const application = await this.employerApplication(userId, candidateId);
      const interview = await this.prisma.interview.create({
        data: { applicationId: application.id, jobId: application.jobId, scheduledAt, mode, round, status: "Scheduled" },
        include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
      });
      await this.prisma.application.update({
        where: { id: application.id },
        data: { status: "INTERVIEW_SCHEDULED", history: { create: { fromStatus: application.status, toStatus: "INTERVIEW_SCHEDULED", actorId: userId } } },
      });
      await this.notifications.notify(application.candidateId, "Interview Updates", "Interview scheduled", `${application.job.title}: ${date} at ${time} (${mode}).`);
      return this.toInterview(interview);
    }

    const consultancy = await this.requireConsultancy(userId);
    const profile = await this.requireVisibleCandidate(candidateId);
    const item: StoredInterview = {
      id: `civ-${Date.now()}`,
      candidateId,
      candidate: profile.user.name,
      jobTitle: "Consultancy interview",
      company: consultancy.name,
      date,
      time,
      mode,
      round,
      status: "Scheduled",
    };
    const list = await this.readConsultancyInterviews(consultancy.id);
    list.unshift(item);
    await this.writeConsultancyInterviews(consultancy.id, list);
    await this.setStage(userId, role, candidateId, "Interview", "");
    await this.notifications.notify(profile.userId, "Interview Updates", "Interview scheduled", `${consultancy.name}: ${date} at ${time} (${mode}).`);
    return item;
  }

  async updateInterview(userId: string, role: UserRole, id: string, input: Record<string, unknown>) {
    if (role === "EMPLOYER") {
      const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
      const interview = await this.prisma.interview.findFirst({
        where: { id, job: { companyId: employer?.companyId ?? "" } },
        include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
      });
      if (!interview) throw new NotFoundException("Interview not found");
      const data: Prisma.InterviewUpdateInput = {};
      if (input.status !== undefined) data.status = oneOf(input.status, ["Completed", "Cancelled"] as const, "Status");
      if (input.date !== undefined || input.time !== undefined) {
        const date = typeof input.date === "string" ? input.date : isoDate(interview.scheduledAt);
        const time = typeof input.time === "string" ? input.time : istTime(interview.scheduledAt);
        data.scheduledAt = fromIst(date, time);
        data.status = "Scheduled";
      }
      const updated = await this.prisma.interview.update({
        where: { id },
        data,
        include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
      });
      if (updated.status === "Completed") {
        await this.prisma.application.update({
          where: { id: updated.applicationId },
          data: { status: "INTERVIEW_COMPLETED", history: { create: { fromStatus: "INTERVIEW_SCHEDULED", toStatus: "INTERVIEW_COMPLETED", actorId: userId } } },
        });
      }
      return this.toInterview(updated);
    }
    const consultancy = await this.requireConsultancy(userId);
    const list = await this.readConsultancyInterviews(consultancy.id);
    const item = list.find((row) => row.id === id);
    if (!item) throw new NotFoundException("Interview not found");
    if (input.status !== undefined) item.status = oneOf(input.status, ["Completed", "Cancelled"] as const, "Status");
    if (typeof input.date === "string") item.date = input.date;
    if (typeof input.time === "string") item.time = input.time;
    if (input.date !== undefined || input.time !== undefined) item.status = "Scheduled";
    await this.writeConsultancyInterviews(consultancy.id, list);
    return item;
  }

  async consultancyProfile(userId: string) {
    const row = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    return row ? this.toConsultancy(row) : null;
  }

  async saveConsultancy(userId: string, input: Record<string, unknown>) {
    const name = text(input.name, "Consultancy name", { min: 2, max: 100 });
    const city = text(input.city, "City", { min: 2, max: 80 });
    const about = text(input.about, "About", { min: 20, max: 1000 });
    const existing = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    const row = existing
      ? await this.prisma.consultancyProfile.update({
          where: { userId },
          data: { name, city, about, ...(existing.name !== name ? { verificationStatus: "PENDING" } : {}) },
        })
      : await this.prisma.consultancyProfile.create({ data: { userId, name, city, about, verificationStatus: "PENDING" } });
    if (!existing || existing.name !== name) {
      await this.prisma.verification.create({ data: { subjectType: "consultancy", subjectId: row.id, status: "PENDING" } });
    }
    return this.toConsultancy(row);
  }

  async requirements(userId: string) {
    const consultancy = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    if (!consultancy) return [];
    const items = await this.prisma.consultancyRequirement.findMany({ where: { consultancyId: consultancy.id }, orderBy: { createdAt: "desc" } });
    return items.map((item) => this.toRequirement(item));
  }

  async addRequirement(userId: string, input: Record<string, unknown>) {
    const consultancy = await this.ensureConsultancy(userId);
    const title = text(input.title, "Title", { min: 3, max: 100 });
    const city = text(input.city, "City", { min: 2, max: 80 });
    const openings = Number(input.openings);
    if (!Number.isInteger(openings) || openings < 1 || openings > 500) throw new BadRequestException("Openings must be a whole number between 1 and 500");
    const item = await this.prisma.consultancyRequirement.create({ data: { consultancyId: consultancy.id, title, city, openings } });
    return this.toRequirement(item);
  }

  async setRequirementStatus(userId: string, id: string, statusValue: unknown) {
    const consultancy = await this.requireConsultancy(userId);
    const status = oneOf(statusValue, ["Open", "Closed"] as const, "Status");
    const item = await this.prisma.consultancyRequirement.findFirst({ where: { id, consultancyId: consultancy.id } });
    if (!item) throw new NotFoundException("Requirement not found");
    return this.toRequirement(await this.prisma.consultancyRequirement.update({ where: { id }, data: { status } }));
  }

  async notes(userId: string) {
    const consultancy = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    if (!consultancy) return [];
    const items = await this.prisma.recruiterNote.findMany({ where: { consultancyId: consultancy.id }, orderBy: { createdAt: "desc" }, take: 100 });
    const profiles = await this.prisma.candidateProfile.findMany({
      where: { id: { in: items.map((item) => item.candidateId) } },
      include: { user: true },
    });
    const names = new Map(profiles.map((item) => [item.id, item.user.name]));
    return items.map((item) => ({ id: item.id, candidate: names.get(item.candidateId) ?? "Candidate", body: item.body, date: isoDate(item.createdAt) }));
  }

  async addNote(userId: string, input: Record<string, unknown>) {
    const consultancy = await this.requireConsultancy(userId);
    const candidateId = text(input.candidateId, "Candidate", { max: 80 });
    const body = text(input.body, "Note", { min: 5, max: 1000 });
    await this.requireVisibleCandidate(candidateId);
    const item = await this.prisma.recruiterNote.create({ data: { consultancyId: consultancy.id, candidateId, body } });
    const profile = await this.prisma.candidateProfile.findUnique({ where: { id: candidateId }, include: { user: true } });
    return { id: item.id, candidate: profile?.user.name ?? "Candidate", body: item.body, date: isoDate(item.createdAt) };
  }

  private async employerCandidates(userId: string) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
    if (!employer) return [];
    const applications = await this.prisma.application.findMany({
      where: { job: { companyId: employer.companyId }, status: { notIn: ["SAVED", "WITHDRAWN"] } },
      include: {
        job: true,
        candidate: { include: { candidateProfile: { include: { ...PROFILE_INCLUDE } } } },
      },
      orderBy: { appliedOn: "desc" },
    });
    const seen = new Set<string>();
    const result = [];
    for (const application of applications) {
      const profile = application.candidate.candidateProfile;
      if (!profile || seen.has(profile.id)) continue;
      seen.add(profile.id);
      result.push(this.toCandidate(profile, application.candidate, {
        appliedFor: application.job.title,
        stage: STAGE_FROM_APP[application.status],
        appliedOn: isoDate(application.appliedOn),
        cvConsent: true,
        job: application.job,
      }));
    }
    return result;
  }

  private async consultancyCandidates(userId: string) {
    const consultancy = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    if (!consultancy || consultancy.verificationStatus !== "VERIFIED") return [];
    const allowed = new Set(await consentingUsers(this.prisma, "CV_CONSULTANCIES"));
    const profiles = await this.prisma.candidateProfile.findMany({
      where: { profileVisible: true, userId: { in: [...allowed] }, user: { deletedAt: null, status: "ACTIVE" } },
      include: { ...PROFILE_INCLUDE, user: true },
      take: 200,
    });
    const outreach = await this.prisma.recruiterOutreach.findMany({ where: { channel: `consultancy:${consultancy.id}` } });
    const stages = new Map(outreach.map((item) => [item.candidateId, item.status]));
    return profiles.map((profile) => this.toCandidate(profile, profile.user, {
      appliedFor: profile.headline || "Open to roles",
      stage: (STAGES as readonly string[]).includes(stages.get(profile.id) ?? "") ? (stages.get(profile.id) as Stage) : "New",
      cvConsent: true,
      job: null,
    }));
  }

  private toCandidate(
    profile: Prisma.CandidateProfileGetPayload<{ include: typeof PROFILE_INCLUDE }>,
    user: { name: string; lastLoginAt: Date | null; updatedAt: Date },
    extra: { appliedFor: string; stage: Stage; appliedOn?: string; cvConsent: boolean; job: { skills: string[]; city: string; salaryMin: number; salaryMax: number; education: string; experienceMin: number; experienceMax: number } | null },
  ) {
    return {
      id: profile.id,
      name: user.name,
      initials: initialsOf(user.name),
      headline: profile.headline,
      city: profile.city,
      experienceYears: experienceYears(profile.experience),
      education: profile.educationLevel || profile.education[0]?.level || "",
      skills: profile.skills.map((item) => item.skill.name),
      expectedSalary: profile.showSalary ? profile.expectedSalary : 0,
      appliedFor: extra.appliedFor,
      stage: extra.stage,
      matchScore: extra.job
        ? matchScore({
            skills: profile.skills.map((item) => item.skill.name),
            city: profile.city,
            expectedSalary: profile.expectedSalary,
            educationLevel: profile.educationLevel,
            experienceYears: experienceYears(profile.experience),
          }, extra.job)
        : 50,
      cvConsent: extra.cvConsent,
      lastActive: isoDate(user.lastLoginAt ?? user.updatedAt),
      ...(extra.appliedOn ? { appliedOn: extra.appliedOn } : {}),
    };
  }

  private async employerApplication(userId: string, candidateId: string) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
    if (!employer) throw new BadRequestException("Create your company profile first");
    const application = await this.prisma.application.findFirst({
      where: { job: { companyId: employer.companyId }, candidate: { candidateProfile: { id: candidateId } }, status: { notIn: ["SAVED", "WITHDRAWN"] } },
      include: { job: true },
      orderBy: { appliedOn: "desc" },
    });
    if (!application) throw new NotFoundException("Candidate not found");
    return application;
  }

  private async requireConsultancy(userId: string) {
    const row = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    if (!row) throw new BadRequestException("Save your consultancy profile first");
    return row;
  }

  private async ensureConsultancy(userId: string) {
    const existing = await this.prisma.consultancyProfile.findUnique({ where: { userId } });
    if (existing) return existing;
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.prisma.consultancyProfile.create({ data: { userId, name: user.name, verificationStatus: "PENDING" } });
  }

  private async requireVisibleCandidate(candidateId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({ where: { id: candidateId }, include: { user: true } });
    if (!profile || !profile.profileVisible) throw new NotFoundException("Candidate not found");
    return profile;
  }

  private toInterview(item: { id: string; scheduledAt: Date; mode: string; round: string; status: string; job: { title: string; company: { name: string } }; application: { candidate: { name: string } } }) {
    return {
      id: item.id,
      jobTitle: item.job.title,
      company: item.job.company.name,
      candidate: item.application.candidate.name,
      date: isoDate(item.scheduledAt),
      time: istTime(item.scheduledAt),
      mode: item.mode,
      round: item.round,
      status: item.status,
    };
  }

  private toConsultancy(row: { id: string; name: string; city: string; about: string; verificationStatus: string }) {
    return {
      id: row.id,
      name: row.name,
      city: row.city,
      about: row.about,
      verification: row.verificationStatus === "VERIFIED" ? "Verified" : row.verificationStatus === "REJECTED" ? "Rejected" : "Pending",
    };
  }

  private toRequirement(item: { id: string; title: string; city: string; openings: number; status: string; createdAt: Date }) {
    return { id: item.id, title: item.title, city: item.city, openings: item.openings, status: item.status === "Closed" ? "Closed" : "Open", createdOn: isoDate(item.createdAt) };
  }

  private interviewKey(consultancyId: string) {
    return `consultancy-interviews:${consultancyId}`;
  }

  private async readConsultancyInterviews(consultancyId: string): Promise<StoredInterview[]> {
    const row = await this.prisma.platformSetting.findUnique({ where: { key: this.interviewKey(consultancyId) } });
    return Array.isArray(row?.value) ? (row.value as unknown as StoredInterview[]) : [];
  }

  private async writeConsultancyInterviews(consultancyId: string, items: StoredInterview[]) {
    await this.prisma.platformSetting.upsert({
      where: { key: this.interviewKey(consultancyId) },
      update: { value: items as unknown as Prisma.InputJsonValue },
      create: { key: this.interviewKey(consultancyId), value: items as unknown as Prisma.InputJsonValue },
    });
  }
}
