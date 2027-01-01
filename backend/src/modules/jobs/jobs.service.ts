import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ApplicationStatus, JobStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { addDays, fromIst, isoDate, istTime } from "../../common/dates";
import { assertPrivateContent, isAllowedCompany, isAllowedJob, LISTING_POLICY_MESSAGE } from "../../common/listing-policy";
import { experienceYears } from "../../common/profile";
import { initialsOf } from "../../common/text";
import { bool, int, list, oneOf, optionalText, text, webLink } from "../../common/validate";
import { NotificationsService } from "../notifications/notifications.service";
import { matchScore } from "./matching";

const FRONTEND_STATUS: Record<ApplicationStatus, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  RECEIVED: "Received",
  VIEWED: "Resume Viewed",
  SHORTLISTED: "Shortlisted",
  INTERVIEW_SCHEDULED: "Interview",
  INTERVIEW_COMPLETED: "Interview",
  SELECTED: "Selected",
  OFFER_RECEIVED: "Offer",
  HIRED: "Hired",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

const JOB_TYPES = ["Full-Time", "Part-Time", "Internship", "Apprenticeship", "Temporary", "Contract"] as const;
const WORK_MODES = ["On-site", "Hybrid", "Remote", "Work From Home"] as const;
const JOB_STATUS_LABEL: Record<JobStatus, "Under review" | "Active" | "Closed" | "Expired" | "Rejected"> = {
  DRAFT: "Under review",
  PENDING_APPROVAL: "Under review",
  PUBLISHED: "Active",
  CLOSED: "Closed",
  EXPIRED: "Expired",
  FLAGGED: "Rejected",
};

const RESPONDED: ApplicationStatus[] = [
  "VIEWED", "SHORTLISTED", "INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED", "SELECTED", "OFFER_RECEIVED", "HIRED", "REJECTED",
];

type CompanyRow = Prisma.CompanyGetPayload<{ include: { jobs: { include: { applications: true } } } }>;

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(userId?: string) {
    await this.expireJobs();
    const jobs = await this.prisma.job.findMany({
      where: { status: JobStatus.PUBLISHED, deadline: { gte: new Date() } },
      include: { company: true },
      orderBy: { postedOn: "desc" },
    });
    const profile = userId ? await this.profileForMatch(userId) : null;
    return jobs.filter(isAllowedJob).map((job) => this.toJob(job, profile));
  }

  async get(id: string, userId?: string) {
    await this.expireJobs();
    const job = await this.prisma.job.findUnique({ where: { id }, include: { company: true } });
    if (!job || !isAllowedJob(job)) return null;
    if (job.status !== JobStatus.PUBLISHED) {
      if (!userId) return null;
      const owns = await this.prisma.employerProfile.findFirst({ where: { userId, companyId: job.companyId } });
      const applied = await this.prisma.application.findUnique({ where: { jobId_candidateId: { jobId: id, candidateId: userId } } });
      if (!owns && !applied) return null;
    }
    const profile = userId ? await this.profileForMatch(userId) : null;
    return this.toJob(job, profile);
  }

  async listCompanies() {
    const companies = await this.prisma.company.findMany({
      include: { jobs: { include: { applications: true } } },
      orderBy: { name: "asc" },
    });
    return companies.filter((company) => this.isPublicCompany(company)).map((company) => this.toCompany(company));
  }

  async getCompany(id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: { jobs: { include: { applications: true } } },
    });
    return company && this.isPublicCompany(company) ? this.toCompany(company) : null;
  }

  async listApplications(userId: string) {
    const apps = await this.prisma.application.findMany({
      where: { candidateId: userId },
      include: { job: { include: { company: true } }, candidate: true },
      orderBy: { appliedOn: "desc" },
    });
    return apps.filter((app) => isAllowedJob(app.job)).map((app) => this.toApplication(app));
  }

  async listInterviews(userId: string) {
    const interviews = await this.prisma.interview.findMany({
      where: { application: { candidateId: userId } },
      include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
      orderBy: { scheduledAt: "asc" },
    });
    return interviews.filter((item) => isAllowedJob(item.job)).map((item) => ({
      id: item.id,
      jobTitle: item.job.title,
      company: item.job.company.name,
      candidate: item.application.candidate.name,
      date: isoDate(item.scheduledAt),
      time: istTime(item.scheduledAt),
      mode: item.mode,
      round: item.round,
      status: item.status,
    }));
  }

  async listSavedIds(userId: string) {
    const saved = await this.prisma.savedJob.findMany({ where: { userId } });
    return saved.map((item) => item.jobId);
  }

  async toggleSaved(userId: string, jobId: string) {
    const existing = await this.prisma.savedJob.findUnique({ where: { userId_jobId: { userId, jobId } } });
    if (existing) await this.prisma.savedJob.delete({ where: { userId_jobId: { userId, jobId } } });
    else await this.prisma.savedJob.create({ data: { userId, jobId } });
    return this.listSavedIds(userId);
  }

  async apply(userId: string, jobId: string, coverNote = "") {
    const note = optionalText(coverNote, "Cover note", 2000);
    const job = await this.prisma.job.findUnique({ where: { id: jobId }, include: { company: true } });
    if (!job || job.status !== "PUBLISHED" || !isAllowedJob(job)) throw new NotFoundException("Job is not open for applications");
    if (job.deadline < new Date()) throw new BadRequestException("This job has expired");
    const existing = await this.prisma.application.findUnique({
      where: { jobId_candidateId: { jobId, candidateId: userId } },
      include: { job: { include: { company: true } }, candidate: true },
    });
    if (existing) return this.toApplication(existing);
    const application = await this.prisma.application.create({
      data: {
        jobId,
        candidateId: userId,
        coverNote: note,
        history: { create: { toStatus: "APPLIED", note: "Application submitted" } },
      },
      include: { job: { include: { company: true } }, candidate: true },
    });
    await this.notifications.notify(userId, "Application Updates", "Application submitted", `Your application for ${job.title} at ${job.company.name} was recorded.`);
    const employers = await this.prisma.employerProfile.findMany({ where: { companyId: job.companyId } });
    for (const employer of employers) {
      await this.notifications.notify(employer.userId, "Application Updates", "New application", `${application.candidate.name} applied for ${job.title}.`);
    }
    return this.toApplication(application);
  }

  async withdraw(userId: string, applicationId: string) {
    const application = await this.prisma.application.findFirst({ where: { id: applicationId, candidateId: userId } });
    if (!application) throw new NotFoundException("Application not found");
    if (application.status === "HIRED" || application.status === "REJECTED") {
      throw new BadRequestException("This application can no longer be withdrawn");
    }
    if (application.status === "WITHDRAWN") return { ok: true };
    await this.prisma.application.update({
      where: { id: applicationId },
      data: { status: "WITHDRAWN", history: { create: { fromStatus: application.status, toStatus: "WITHDRAWN" } } },
    });
    await this.prisma.interview.updateMany({
      where: { applicationId, status: "Scheduled" },
      data: { status: "Cancelled" },
    });
    return { ok: true };
  }

  async employerCompany(userId: string) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId }, include: { company: true } });
    return employer ? this.toEmployerCompany(employer.company, employer.verificationStatus) : null;
  }

  async saveCompany(userId: string, input: Record<string, unknown>) {
    const name = text(input.name, "Company name", { min: 2, max: 100 });
    const industry = text(input.industry, "Industry", { min: 2, max: 80 });
    const city = text(input.city, "City", { min: 2, max: 80 });
    const size = optionalText(input.size, "Company size", 40);
    const website = webLink(input.website, "Website");
    const about = text(input.about, "About the company", { min: 30, max: 1000 });
    assertPrivateContent([name, industry], [about, website]);
    if (!isAllowedCompany({ name, industry, about, website })) throw new BadRequestException(LISTING_POLICY_MESSAGE);

    const existing = await this.prisma.employerProfile.findUnique({ where: { userId }, include: { company: true } });
    if (!existing) {
      const company = await this.prisma.company.create({
        data: { name, initials: initialsOf(name), industry, city, size, website, about, verified: false },
      });
      const employer = await this.prisma.employerProfile.create({
        data: { userId, companyId: company.id, verificationStatus: "PENDING" },
      });
      await this.prisma.verification.create({
        data: { companyId: company.id, subjectType: "company", subjectId: company.id, status: "PENDING" },
      });
      return this.toEmployerCompany(company, employer.verificationStatus);
    }

    const nameChanged = existing.company.name.trim() !== name;
    const reset = existing.company.verified && nameChanged;
    const company = await this.prisma.company.update({
      where: { id: existing.companyId },
      data: { name, initials: initialsOf(name), industry, city, size, website, about, ...(reset ? { verified: false } : {}) },
    });
    let verificationStatus = existing.verificationStatus;
    if (reset) {
      verificationStatus = "PENDING";
      await this.prisma.employerProfile.update({ where: { id: existing.id }, data: { verificationStatus: "PENDING" } });
      await this.prisma.verification.create({
        data: { companyId: company.id, subjectType: "company", subjectId: company.id, status: "PENDING", notes: "Company name changed" },
      });
    }
    return this.toEmployerCompany(company, verificationStatus);
  }

  async createJob(employerUserId: string, input: Record<string, unknown>) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId: employerUserId }, include: { company: true } });
    if (!employer) throw new BadRequestException("Create your company profile first");
    const title = text(input.title, "Job title", { min: 4, max: 100 });
    const type = oneOf(input.type, JOB_TYPES, "Job type");
    const mode = oneOf(input.mode, WORK_MODES, "Work mode");
    const openings = int(input.openings, "Openings", 1, 500);
    const education = text(input.education, "Education", { min: 1, max: 80 });
    const experienceMin = int(input.experienceMin, "Minimum experience", 0, 30);
    const skills = list(input.skills, "Skills", { maxItems: 20, max: 60 });
    if (skills.length < 1) throw new BadRequestException("List at least one skill");
    const city = text(input.city, "City", { min: 2, max: 80 });
    const salaryMin = int(input.salaryMin, "Minimum salary", 60000, 20_000_000);
    const salaryMax = int(input.salaryMax, "Maximum salary", 60000, 20_000_000);
    if (salaryMax < salaryMin) throw new BadRequestException("Maximum salary must be at least the minimum");
    const description = text(input.description, "Job description", { min: 40, max: 3000 });
    assertPrivateContent([title, employer.company.industry], [description, skills]);
    if (!isAllowedCompany(employer.company)) throw new BadRequestException(LISTING_POLICY_MESSAGE);
    const experienceMax = experienceMin + 3;
    const level = experienceMin === 0 ? "Fresher" : "Experienced";
    const deadline = fromIst(isoDate(addDays(new Date(), 30)), "23:59");
    const job = await this.prisma.job.create({
      data: {
        companyId: employer.companyId,
        postedById: employerUserId,
        title,
        city,
        salaryMin,
        salaryMax,
        experienceMin,
        experienceMax,
        education,
        industry: employer.company.industry,
        skills,
        type,
        mode,
        sector: "Private",
        level,
        description,
        responsibilities: [],
        openings,
        deadline,
        status: "PENDING_APPROVAL",
      },
      include: { company: true, applications: true },
    });
    return this.toEmployerJob(job);
  }

  async employerJobs(userId: string) {
    await this.expireJobs();
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
    if (!employer) return [];
    const jobs = await this.prisma.job.findMany({
      where: { companyId: employer.companyId },
      include: { company: true, applications: true },
      orderBy: { createdAt: "desc" },
    });
    return jobs.filter(isAllowedJob).map((job) => this.toEmployerJob(job));
  }

  async setJobOpen(userId: string, jobId: string, openValue: unknown) {
    const open = bool(openValue, "Open");
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
    if (!employer) throw new BadRequestException("Create your company profile first");
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, companyId: employer.companyId },
      include: { company: true, applications: true },
    });
    if (!job || !isAllowedJob(job)) throw new NotFoundException("Job not found");
    if (!open) {
      const closed = await this.prisma.job.update({
        where: { id: job.id },
        data: { status: "CLOSED" },
        include: { company: true, applications: true },
      });
      return this.toEmployerJob(closed);
    }
    if (job.status === "FLAGGED") throw new BadRequestException("A rejected job cannot be reopened");
    const reopened = await this.prisma.job.update({
      where: { id: job.id },
      data: { status: "PENDING_APPROVAL", deadline: fromIst(isoDate(addDays(new Date(), 30)), "23:59") },
      include: { company: true, applications: true },
    });
    return this.toEmployerJob(reopened);
  }

  private async expireJobs() {
    await this.prisma.job.updateMany({ where: { status: "PUBLISHED", deadline: { lt: new Date() } }, data: { status: "EXPIRED" } });
  }

  private isPublicCompany(company: CompanyRow) {
    if (!isAllowedCompany(company)) return false;
    const published = company.jobs.some((job) => job.status === "PUBLISHED" && isAllowedJob({ ...job, company }));
    return company.verified || published;
  }

  private async profileForMatch(userId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } }, experience: true },
    });
    if (!profile) return null;
    return {
      skills: profile.skills.map((item) => item.skill.name),
      city: profile.city,
      expectedSalary: profile.expectedSalary,
      educationLevel: profile.educationLevel,
      experienceYears: experienceYears(profile.experience),
    };
  }

  private toJob(job: Prisma.JobGetPayload<{ include: { company: true } }>, profile: Awaited<ReturnType<JobsService["profileForMatch"]>>) {
    return {
      id: job.id,
      title: job.title,
      companyId: job.companyId,
      company: job.company.name,
      companyInitials: job.company.initials || initialsOf(job.company.name),
      verified: job.company.verified,
      city: job.city,
      distanceKm: 0,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      experienceMin: job.experienceMin,
      experienceMax: job.experienceMax,
      education: job.education,
      industry: job.industry,
      skills: job.skills,
      type: job.type,
      mode: job.mode,
      sector: "Private",
      level: job.level,
      featured: job.featured,
      postedOn: isoDate(job.postedOn),
      deadline: isoDate(job.deadline),
      description: job.description,
      responsibilities: job.responsibilities,
      matchScore: matchScore(profile, job),
      openings: job.openings,
      officialSourceUrl: job.officialSourceUrl,
      eligibility: job.eligibility,
      ageLimit: job.ageLimit,
    };
  }

  private toEmployerJob(job: Prisma.JobGetPayload<{ include: { company: true; applications: true } }>) {
    return {
      ...this.toJob(job, null),
      status: JOB_STATUS_LABEL[job.status],
      applicants: job.applications.filter((item) => item.status !== "WITHDRAWN" && item.status !== "SAVED").length,
    };
  }

  private toCompany(company: CompanyRow) {
    const published = company.jobs.filter((job) => job.status === "PUBLISHED" && isAllowedJob({ ...job, company }));
    const applications = company.jobs.flatMap((job) => job.applications).filter((item) => item.status !== "SAVED" && item.status !== "WITHDRAWN");
    const responded = applications.filter((item) => RESPONDED.includes(item.status)).length;
    const hires = applications.filter((item) => item.status === "HIRED").length;
    const responseRate = applications.length ? responded / applications.length : 0;
    return {
      id: company.id,
      name: company.name,
      initials: company.initials || initialsOf(company.name),
      industry: company.industry,
      city: company.city,
      size: company.size,
      founded: company.founded ?? 0,
      verified: company.verified,
      about: company.about,
      openRoles: published.length,
      trust: [
        {
          key: "verification",
          label: "Business verification",
          status: company.verified ? "verified" : "unverified",
          detail: company.verified ? "Checked by the NearKaam team." : "The NearKaam team has not verified this company yet.",
        },
        {
          key: "response",
          label: "Employer response",
          status: applications.length === 0 ? "unverified" : responseRate >= 0.7 ? "verified" : responseRate > 0 ? "partial" : "unverified",
          detail: applications.length === 0
            ? "No applications have been recorded yet."
            : `${responded} of ${applications.length} applicants received an update from this employer.`,
        },
        {
          key: "hires",
          label: "Confirmed hires",
          status: hires > 0 ? "verified" : "unverified",
          detail: hires > 0 ? `${hires} hire${hires === 1 ? "" : "s"} recorded on NearKaam.` : "No hires have been recorded on NearKaam yet.",
        },
      ],
    };
  }

  private toEmployerCompany(company: { id: string; name: string; industry: string; city: string; size: string; website: string; about: string; verified: boolean }, verificationStatus: string) {
    const verification = company.verified || verificationStatus === "VERIFIED"
      ? "Verified"
      : verificationStatus === "REJECTED"
        ? "Rejected"
        : "Pending";
    return {
      id: company.id,
      name: company.name,
      industry: company.industry,
      city: company.city,
      size: company.size,
      website: company.website,
      about: company.about,
      verification,
    };
  }

  private toApplication(app: Prisma.ApplicationGetPayload<{ include: { job: { include: { company: true } }; candidate: true } }>) {
    return {
      id: app.id,
      jobId: app.jobId,
      jobTitle: app.job.title,
      company: app.job.company.name,
      city: app.job.city,
      status: FRONTEND_STATUS[app.status],
      appliedOn: isoDate(app.appliedOn),
      updatedOn: isoDate(app.updatedAt),
      candidate: app.candidate.name,
    };
  }
}
