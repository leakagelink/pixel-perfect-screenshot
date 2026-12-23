import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ApplicationStatus, JobStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { initialsOf } from "../../common/text";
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
  WITHDRAWN: "Rejected",
};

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
    return jobs.map((job) => this.toJob(job, profile));
  }

  async get(id: string, userId?: string) {
    const job = await this.prisma.job.findUnique({ where: { id }, include: { company: true } });
    if (!job) return null;
    const profile = userId ? await this.profileForMatch(userId) : null;
    return this.toJob(job, profile);
  }

  async listCompanies() {
    const companies = await this.prisma.company.findMany({ include: { jobs: { where: { status: "PUBLISHED" } } }, orderBy: { name: "asc" } });
    return companies.map((company) => this.toCompany(company, company.jobs.length));
  }

  async getCompany(id: string) {
    const company = await this.prisma.company.findUnique({ where: { id }, include: { jobs: { where: { status: "PUBLISHED" } } } });
    return company ? this.toCompany(company, company.jobs.length) : null;
  }

  async listApplications(userId: string) {
    const apps = await this.prisma.application.findMany({
      where: { candidateId: userId },
      include: { job: { include: { company: true } }, candidate: true },
      orderBy: { appliedOn: "desc" },
    });
    return apps.map((app) => this.toApplication(app));
  }

  async listInterviews(userId: string) {
    const interviews = await this.prisma.interview.findMany({
      where: { application: { candidateId: userId } },
      include: { job: { include: { company: true } }, application: { include: { candidate: true } } },
      orderBy: { scheduledAt: "asc" },
    });
    return interviews.map((item) => ({
      id: item.id,
      jobTitle: item.job.title,
      company: item.job.company.name,
      candidate: item.application.candidate.name,
      date: isoDate(item.scheduledAt),
      time: item.scheduledAt.toISOString().slice(11, 16),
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
    const job = await this.prisma.job.findUnique({ where: { id: jobId }, include: { company: true } });
    if (!job || job.status !== "PUBLISHED") throw new NotFoundException("Job is not open for applications");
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
        coverNote,
        history: { create: { toStatus: "APPLIED", note: "Application submitted" } },
      },
      include: { job: { include: { company: true } }, candidate: true },
    });
    await this.notifications.notify(userId, "Application Updates", "Application submitted", `Your application for ${job.title} at ${job.company.name} was recorded.`);
    return this.toApplication(application);
  }

  async withdraw(userId: string, applicationId: string) {
    const application = await this.prisma.application.findFirst({ where: { id: applicationId, candidateId: userId } });
    if (!application) throw new NotFoundException("Application not found");
    await this.prisma.application.update({
      where: { id: applicationId },
      data: { status: "WITHDRAWN", history: { create: { fromStatus: application.status, toStatus: "WITHDRAWN" } } },
    });
    return { ok: true };
  }

  async createJob(employerUserId: string, input: Record<string, unknown>) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId: employerUserId } });
    if (!employer) throw new BadRequestException("Complete employer registration first");
    const job = await this.prisma.job.create({
      data: {
        companyId: employer.companyId,
        postedById: employerUserId,
        title: String(input.title ?? ""),
        city: String(input.city ?? ""),
        salaryMin: Number(input.salaryMin ?? 0),
        salaryMax: Number(input.salaryMax ?? 0),
        experienceMin: Number(input.experienceMin ?? 0),
        experienceMax: Number(input.experienceMax ?? 0),
        education: String(input.education ?? ""),
        industry: String(input.industry ?? ""),
        skills: Array.isArray(input.skills) ? input.skills.map(String) : [],
        type: String(input.type ?? "Full-Time"),
        mode: String(input.mode ?? "On-site"),
        sector: String(input.sector ?? "Private"),
        level: String(input.level ?? "Fresher"),
        description: String(input.description ?? ""),
        responsibilities: Array.isArray(input.responsibilities) ? input.responsibilities.map(String) : [],
        openings: Number(input.openings ?? 1),
        deadline: new Date(String(input.deadline ?? new Date(Date.now() + 30 * 86400000).toISOString())),
        officialSourceUrl: input.officialSourceUrl ? String(input.officialSourceUrl) : null,
        status: "PENDING_APPROVAL",
      },
      include: { company: true },
    });
    return this.toJob(job, null);
  }

  async employerJobs(userId: string) {
    const employer = await this.prisma.employerProfile.findUnique({ where: { userId } });
    if (!employer) return [];
    const jobs = await this.prisma.job.findMany({ where: { companyId: employer.companyId }, include: { company: true }, orderBy: { createdAt: "desc" } });
    return jobs.map((job) => this.toJob(job, null));
  }

  private async expireJobs() {
    await this.prisma.job.updateMany({ where: { status: "PUBLISHED", deadline: { lt: new Date() } }, data: { status: "EXPIRED" } });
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
      experienceYears: profile.experience.reduce((sum, item) => sum + (item.current ? 1 : 0), 0),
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
      sector: job.sector,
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

  private toCompany(company: { id: string; name: string; initials: string; industry: string; city: string; size: string; founded: number | null; verified: boolean; about: string }, openRoles: number) {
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
      openRoles,
      trust: [
        { key: "verification", label: "Business verification", status: company.verified ? "verified" : "unverified", detail: company.verified ? "Registration documents checked by the platform team." : "Verification is pending." },
        { key: "salary", label: "Salary transparency", status: "partial", detail: "Share of postings that show a salary range." },
        { key: "response", label: "Employer response", status: "partial", detail: "How consistently applicants hear back." },
        { key: "reviews", label: "Candidate reviews", status: "partial", detail: "Feedback left by candidates after interviews." },
        { key: "complaints", label: "Complaint resolution", status: "partial", detail: "Whether reported issues were resolved." },
        { key: "history", label: "Hiring history", status: "partial", detail: "Whether past postings led to confirmed hires." },
      ],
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
