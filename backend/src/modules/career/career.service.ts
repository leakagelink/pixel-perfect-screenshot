import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { isAllowedJob } from "../../common/listing-policy";
import { isoDate } from "../../common/dates";
import { PROFILE_INCLUDE, refreshCompletion, replaceSkills, toPassport } from "../../common/profile";
import { list, optionalText, text } from "../../common/validate";
import { ASSESSMENT_BANK, publicQuestions, readQuestions } from "./assessment-bank";

const DEFAULT_QUESTIONS = [
  { track: "HR", question: "Tell me about yourself.", tip: "Keep it under two minutes: education, one strength with an example, and why this role." },
  { track: "HR", question: "Why do you want this job?", tip: "Connect one skill from your resume to a duty in the job description." },
  { track: "HR", question: "What is a weakness you are working on?", tip: "Name a real, small gap and the step you already take to improve it." },
  { track: "Technical", question: "How do you check that a spreadsheet total is correct?", tip: "Mention a second method, such as SUM of a filtered range or a pivot." },
  { track: "Technical", question: "Walk me through how you would record a sales invoice.", tip: "Cover the customer, items, tax and the payment follow-up." },
  { track: "Role-specific", question: "A customer is unhappy with a delay. What do you do first?", tip: "Listen, acknowledge, then give a clear next step and a time." },
  { track: "Role-specific", question: "How would you organise a day's field visits?", tip: "Group nearby outlets, note priorities, and leave time for follow-up." },
];

@Injectable()
export class CareerService {
  constructor(private readonly prisma: PrismaService) {}

  async assessments(userId: string) {
    await this.ensureAssessments();
    const items = await this.prisma.assessment.findMany({ include: { attempts: { where: { userId }, orderBy: { takenOn: "desc" }, take: 1 } } });
    return items.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      minutes: item.minutes,
      questions: readQuestions(item.questions).length,
      score: item.attempts[0]?.score ?? null,
      takenOn: item.attempts[0] ? isoDate(item.attempts[0].takenOn) : null,
    }));
  }

  async assessmentQuestions(id: string) {
    await this.ensureAssessments();
    const assessment = await this.prisma.assessment.findUnique({ where: { id } });
    if (!assessment) throw new NotFoundException("Assessment not found");
    return publicQuestions(readQuestions(assessment.questions));
  }

  async submitAssessment(userId: string, assessmentId: string, answers: number[]) {
    await this.ensureAssessments();
    const assessment = await this.prisma.assessment.findUnique({ where: { id: assessmentId } });
    if (!assessment) throw new BadRequestException("Assessment not found");
    const questions = readQuestions(assessment.questions);
    if (!questions.length) throw new BadRequestException("This assessment has no questions yet");
    if (!Array.isArray(answers) || answers.length !== questions.length) throw new BadRequestException("Answer every question before submitting");
    const correct = questions.filter((question, index) => question.answer === answers[index]).length;
    const score = Math.round((correct / questions.length) * 100);
    await this.prisma.assessmentAttempt.create({ data: { assessmentId, userId, score } });
    return { score, correct, total: questions.length, answers: questions.map((question) => question.answer) };
  }

  async diagnosis(userId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { skills: true, resumes: true, experience: true, education: true, passport: true },
    });
    const applications = await this.prisma.application.findMany({ where: { candidateId: userId } });
    const viewed = applications.filter((item) => item.status !== "APPLIED" && item.status !== "RECEIVED").length;
    const about = profile?.about || profile?.passport?.about || "";
    return [
      { key: "profile", label: "Profile completion", score: profile?.completionPercent ?? 0, summary: "Complete profiles are easier for employers to evaluate.", suggestions: ["Add education, skills and a short summary."] },
      { key: "resume", label: "Resume readiness", score: about.length >= 30 || (profile?.resumes.length ?? 0) > 0 ? 80 : 20, summary: about.length >= 30 ? "Your Career Passport has a summary." : "Add a short summary on your resume page.", suggestions: ["Write a two-line summary with one result."] },
      { key: "skills", label: "Skill coverage", score: Math.min(100, (profile?.skills.length ?? 0) * 12), summary: "Skill lists help matching and recruiter search.", suggestions: ["Add role-specific skills."] },
      { key: "response", label: "Employer response", score: applications.length ? Math.round((viewed / applications.length) * 100) : 0, summary: "This score uses your actual application history.", suggestions: ["Follow up on applications that stay unread."] },
    ];
  }

  async salaryBenchmarks() {
    const stored = await this.prisma.salaryBenchmark.findMany();
    if (stored.length) return stored;
    const jobs = await this.prisma.job.findMany({ where: { status: "PUBLISHED" }, select: { title: true, city: true, industry: true, salaryMin: true, salaryMax: true, experienceMin: true } });
    const groups = new Map<string, { role: string; city: string; industry: string; experience: "0-2 yrs" | "3-5 yrs" | "6-10 yrs"; values: number[] }>();
    for (const job of jobs) {
      const experience = job.experienceMin >= 6 ? "6-10 yrs" : job.experienceMin >= 3 ? "3-5 yrs" : "0-2 yrs";
      const key = `${job.title}|${job.city}|${job.industry}|${experience}`;
      const current = groups.get(key) ?? { role: job.title, city: job.city, industry: job.industry, experience, values: [] };
      current.values.push(Math.round((job.salaryMin + job.salaryMax) / 2));
      groups.set(key, current);
    }
    return [...groups.values()].map((group) => {
      const sorted = [...group.values].sort((a, b) => a - b);
      const mid = sorted[Math.floor(sorted.length / 2)] ?? 0;
      return { role: group.role, city: group.city, industry: group.industry, experience: group.experience, listings: sorted.length, low: sorted[0] ?? 0, median: mid, high: sorted[sorted.length - 1] ?? 0 };
    });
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

  async rejections(userId: string) {
    const apps = await this.prisma.application.findMany({
      where: { candidateId: userId, status: "REJECTED" },
      include: { job: { include: { company: true } }, history: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    return apps.filter((app) => isAllowedJob(app.job)).map((app) => ({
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
      include: { candidateProfile: { include: PROFILE_INCLUDE } },
    });
    return toPassport(user.name, user.candidateProfile);
  }

  async savePassport(userId: string, input: Record<string, unknown>) {
    const headline = optionalText(input.headline, "Headline", 120);
    const city = optionalText(input.city, "City", 60);
    const about = optionalText(input.about, "Summary", 1500);
    const skills = list(input.skills, "Skills", { maxItems: 30 });
    const entries = (value: unknown) => {
      if (!Array.isArray(value)) return [];
      return value.slice(0, 12).map((item) => {
        const row = item && typeof item === "object" ? item as Record<string, unknown> : {};
        return {
          title: optionalText(row.title, "Title", 120),
          org: optionalText(row.org, "Organisation", 120),
          period: optionalText(row.period, "Period", 40),
          detail: optionalText(row.detail, "Detail", 400),
        };
      }).filter((item) => item.title);
    };
    const extras = {
      education: entries(input.education),
      experience: entries(input.experience),
      certifications: entries(input.certifications),
      portfolio: entries(input.portfolio),
    };
    const profile = await this.prisma.candidateProfile.upsert({
      where: { userId },
      update: { headline, city, about },
      create: { userId, headline, city, about },
    });
    await this.prisma.careerPassport.upsert({
      where: { profileId: profile.id },
      update: { about, portfolio: extras as unknown as Prisma.InputJsonValue },
      create: { profileId: profile.id, about, portfolio: extras as unknown as Prisma.InputJsonValue },
    });
    await replaceSkills(this.prisma, profile.id, skills);
    await refreshCompletion(this.prisma, userId);
    return this.passport(userId);
  }

  async interviewQuestions() {
    const items = await this.prisma.interviewQuestion.findMany();
    if (items.length) return items;
    await this.prisma.interviewQuestion.createMany({ data: DEFAULT_QUESTIONS });
    return this.prisma.interviewQuestion.findMany();
  }

  async interviewPractice(userId: string) {
    const items = await this.prisma.interviewSession.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 });
    return items.map((item) => ({
      id: item.id,
      track: item.track,
      answered: Array.isArray(item.transcript) ? item.transcript.length : 0,
      feedback: item.feedback ?? "",
      date: isoDate(item.createdAt),
    }));
  }

  async saveInterviewPractice(userId: string, input: Record<string, unknown>) {
    const track = text(input.track, "Track", { max: 40 });
    const answers = Array.isArray(input.answers) ? input.answers : [];
    const cleaned = answers.slice(0, 20).map((item) => {
      const row = item && typeof item === "object" ? item as Record<string, unknown> : {};
      return { question: optionalText(row.question, "Question", 300), answer: optionalText(row.answer, "Answer", 2000) };
    }).filter((item) => item.question);
    const detailed = cleaned.filter((item) => item.answer.trim().split(/\s+/).filter(Boolean).length >= 20).length;
    const feedback = cleaned.length
      ? `${detailed} of ${cleaned.length} answers had enough detail. Add one specific example and a result to shorter answers.`
      : "Answer at least one question to save practice.";
    const item = await this.prisma.interviewSession.create({
      data: { userId, track, transcript: cleaned as unknown as Prisma.InputJsonValue, feedback },
    });
    return { id: item.id, track: item.track, answered: cleaned.length, feedback, date: isoDate(item.createdAt) };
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

  private async ensureAssessments() {
    for (const item of ASSESSMENT_BANK) {
      await this.prisma.assessment.upsert({
        where: { id: item.id },
        update: { name: item.name, category: item.category, minutes: item.minutes, questions: item.questions as unknown as Prisma.InputJsonValue },
        create: { id: item.id, name: item.name, category: item.category, minutes: item.minutes, questions: item.questions as unknown as Prisma.InputJsonValue },
      });
    }
  }
}
