import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { canDistributeCv, type PlanId } from "../membership/entitlements";

@Injectable()
export class CareerService {
  constructor(private readonly prisma: PrismaService) {}

  async assessments(userId: string) {
    const items = await this.prisma.assessment.findMany({ include: { attempts: { where: { userId }, orderBy: { takenOn: "desc" }, take: 1 } } });
    return items.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      minutes: item.minutes,
      questions: Array.isArray(item.questions) ? item.questions.length : 0,
      score: item.attempts[0]?.score ?? null,
      takenOn: item.attempts[0] ? isoDate(item.attempts[0].takenOn) : null,
    }));
  }

  async submitAssessment(userId: string, assessmentId: string, answers: number[]) {
    const assessment = await this.prisma.assessment.findUnique({ where: { id: assessmentId } });
    if (!assessment) throw new BadRequestException("Assessment not found");
    const questions = assessment.questions as { answer: number }[];
    const correct = questions.filter((question, index) => question.answer === answers[index]).length;
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    await this.prisma.assessmentAttempt.create({ data: { assessmentId, userId, score } });
    return { score };
  }

  async diagnosis(userId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { skills: true, resumes: true, experience: true, education: true },
    });
    const applications = await this.prisma.application.findMany({ where: { candidateId: userId } });
    const viewed = applications.filter((item) => item.status !== "APPLIED" && item.status !== "RECEIVED").length;
    const factors = [
      { key: "profile", label: "Profile completion", score: profile?.completionPercent ?? 0, summary: "Complete profiles are easier for employers to evaluate.", suggestions: ["Add education, skills and a resume."] },
      { key: "resume", label: "Resume readiness", score: profile?.resumes.length ? 80 : 20, summary: profile?.resumes.length ? "A resume is on file." : "No resume has been uploaded yet.", suggestions: ["Upload a clear PDF resume."] },
      { key: "skills", label: "Skill coverage", score: Math.min(100, (profile?.skills.length ?? 0) * 12), summary: "Skill lists help matching and recruiter search.", suggestions: ["Add role-specific skills."] },
      { key: "response", label: "Employer response", score: applications.length ? Math.round((viewed / applications.length) * 100) : 0, summary: "This score uses your actual application history.", suggestions: ["Follow up on applications that stay unread."] },
    ];
    return factors;
  }

  async salaryBenchmarks() {
    return this.prisma.salaryBenchmark.findMany();
  }

  async cvDistribution(userId: string) {
    const logs = await this.prisma.cvDistributionLog.findMany({
      where: { campaign: { candidateId: userId } },
      orderBy: { sharedOn: "desc" },
    });
    return logs.map((item) => ({
      id: item.id,
      target: item.targetName,
      targetType: item.targetType,
      city: item.city,
      sharedOn: isoDate(item.sharedOn),
      status: item.status,
      response: item.response,
    }));
  }

  async startCvDistribution(userId: string, planId: PlanId) {
    if (!canDistributeCv(planId)) throw new BadRequestException("CV distribution requires Career Plus or higher");
    const consent = await this.prisma.consentRecord.findFirst({ where: { userId, type: "CV_EMPLOYERS", granted: true, withdrawnAt: null }, orderBy: { recordedAt: "desc" } });
    if (!consent) throw new BadRequestException("Explicit CV sharing consent is required");
    const campaign = await this.prisma.cvDistributionCampaign.create({ data: { candidateId: userId, status: "Queued" } });
    return campaign;
  }

  async rejections(userId: string) {
    const apps = await this.prisma.application.findMany({
      where: { candidateId: userId, status: "REJECTED" },
      include: { job: { include: { company: true } }, history: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    return apps.map((app) => ({
      id: app.id,
      jobTitle: app.job.title,
      company: app.job.company.name,
      date: isoDate(app.updatedAt),
      stage: "Rejected",
      feedback: app.history[0]?.note || null,
      improvements: ["Review the job requirements and update your resume with matching evidence."],
      skills: app.job.skills,
    }));
  }

  async passport(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { candidateProfile: { include: { education: true, experience: true, certifications: true, skills: { include: { skill: true } }, passport: true } } },
    });
    const profile = user.candidateProfile;
    return {
      name: user.name,
      headline: profile?.headline ?? "",
      city: profile?.city ?? "",
      about: profile?.passport?.about || profile?.about || "",
      skills: profile?.skills.map((item) => item.skill.name) ?? [],
      education: (profile?.education ?? []).map((item) => ({ title: item.degree || item.level, org: item.institution, period: item.graduationYear ? String(item.graduationYear) : "", detail: item.level })),
      experience: (profile?.experience ?? []).map((item) => ({ title: item.title, org: item.company, period: item.current ? "Present" : "", detail: item.description })),
      certifications: (profile?.certifications ?? []).map((item) => ({ title: item.name, org: item.issuer, period: item.year ? String(item.year) : "", detail: "" })),
      portfolio: Array.isArray(profile?.passport?.portfolio) ? profile?.passport?.portfolio : [],
    };
  }

  async interviewQuestions() {
    return this.prisma.interviewQuestion.findMany();
  }

  async weeklyActivity(userId: string) {
    const since = new Date(Date.now() - 7 * 86400000);
    const [applications, tasks] = await Promise.all([
      this.prisma.application.findMany({ where: { candidateId: userId, appliedOn: { gte: since } } }),
      this.prisma.taskAssignment.findMany({ where: { workerId: userId, createdAt: { gte: since } } }),
    ]);
    const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return labels.map((label, index) => ({
      label,
      value: applications.filter((item) => item.appliedOn.getDay() === index).length,
      secondary: tasks.filter((item) => item.createdAt.getDay() === index).length,
    }));
  }
}
