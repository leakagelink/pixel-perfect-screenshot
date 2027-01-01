import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { startOfIstDay } from "../../common/dates";
import { AGENT_POLICY_REPLY, hasGovernmentContent, isGovernmentHeadline } from "../../common/listing-policy";
import { text } from "../../common/validate";
import { aiDailyLimit, type PlanId } from "../membership/entitlements";
import { JobsService } from "../jobs/jobs.service";

const REWARD_SIZE = 2;
const REWARD_CAP = 5;

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly jobs: JobsService,
  ) {}

  async history(userId: string) {
    const session = await this.ensureSession(userId);
    const messages = await this.prisma.aiMessage.findMany({ where: { sessionId: session.id }, orderBy: { createdAt: "asc" } });
    if (!messages.length) {
      return [{ id: "welcome", from: "agent", text: "I can help with jobs, resumes, interviews and career planning. Recommendations are guidance, not verified facts." }];
    }
    return messages.map((item) => item.fromRole !== "user" && hasGovernmentContent(item.text) ? { id: item.id, from: "agent", text: AGENT_POLICY_REPLY } : ({ id: item.id, from: item.fromRole === "user" ? "user" : "agent", text: item.text, ...(item.jobIds.length ? { jobIds: item.jobIds } : {}) }));
  }

  async send(userId: string, raw: string, planId: PlanId) {
    const message = text(raw, "Message", { min: 1, max: 2000 });
    const usage = await this.usage(userId, planId);
    if (usage.used >= usage.limit) throw new ServiceUnavailableException("Daily AI usage limit reached for your plan");
    const session = await this.ensureSession(userId);
    await this.prisma.aiMessage.create({ data: { sessionId: session.id, fromRole: "user", text: message } });
    if (isGovernmentHeadline(message) || hasGovernmentContent(message)) {
      await this.prisma.aiUsage.create({ data: { userId, provider: "guide", model: "policy", tokensIn: 0, tokensOut: 0 } });
      await this.prisma.aiMessage.create({ data: { sessionId: session.id, fromRole: "agent", text: AGENT_POLICY_REPLY, jobIds: [] } });
      return this.history(userId);
    }
    const jobs = await this.jobs.list(userId);
    const top = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
    const reply = await this.complete(userId, message, top.map((job) => `${job.title} at ${job.company} in ${job.city}`));
    if (hasGovernmentContent(reply.text)) {
      await this.prisma.aiMessage.create({ data: { sessionId: session.id, fromRole: "agent", text: AGENT_POLICY_REPLY, jobIds: [], tokensIn: reply.tokensIn, tokensOut: reply.tokensOut } });
      return this.history(userId);
    }
    await this.prisma.aiMessage.create({
      data: { sessionId: session.id, fromRole: "agent", text: reply.text, jobIds: /job|match|recommend|apply/i.test(message) ? top.map((job) => job.id) : [], tokensIn: reply.tokensIn, tokensOut: reply.tokensOut },
    });
    return this.history(userId);
  }

  async clear(userId: string) {
    const session = await this.ensureSession(userId);
    await this.prisma.aiMessage.deleteMany({ where: { sessionId: session.id } });
    return this.history(userId);
  }

  async usage(userId: string, planId: PlanId) {
    const start = startOfIstDay();
    const used = await this.prisma.aiUsage.count({ where: { userId, createdAt: { gte: start } } });
    const rewardsToday = await this.prisma.analyticsEvent.count({ where: { userId, name: "ad-reward", createdAt: { gte: start } } });
    return {
      used,
      limit: aiDailyLimit(planId) + rewardsToday * REWARD_SIZE,
      rewardsToday,
      rewardCap: REWARD_CAP,
      rewardSize: REWARD_SIZE,
      mode: this.hasProvider() ? "ai" as const : "guide" as const,
    };
  }

  async claimReward(userId: string, planId: PlanId) {
    const current = await this.usage(userId, planId);
    if (current.rewardsToday >= REWARD_CAP) throw new BadRequestException("You have already claimed today's rewarded ads");
    await this.prisma.analyticsEvent.create({ data: { userId, name: "ad-reward", metadata: { size: REWARD_SIZE } } });
    return this.usage(userId, planId);
  }

  async report(userId: string, messageId: string, reason: string, reply: string) {
    const subject = text(`${reason || "AI reply"} — ${(reply || messageId).slice(0, 180)}`, "Report", { min: 4, max: 240 });
    await this.prisma.safetyReport.create({ data: { userId, type: "AI reply", subject } });
    return { ok: true };
  }

  private hasProvider() {
    return Boolean(this.config.get<string>("GEMINI_API_KEY") || this.config.get<string>("OPENAI_API_KEY"));
  }

  private async ensureSession(userId: string) {
    const existing = await this.prisma.aiSession.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } });
    return existing ?? this.prisma.aiSession.create({ data: { userId } });
  }

  private async complete(userId: string, message: string, jobHints: string[]) {
    const geminiKey = this.config.get<string>("GEMINI_API_KEY");
    const openaiKey = this.config.get<string>("OPENAI_API_KEY");
    const provider = this.config.get<string>("AI_PROVIDER") ?? "gemini";
    const system = `You are NearKaam's career assistant for private-sector jobs in India. Discuss only private companies and private-sector roles. Never provide, recommend or discuss government jobs, public-sector undertakings, government recruitment exams, government schemes, government services or any other government information, and never link to government websites. If asked about any of these, reply only with: "${AGENT_POLICY_REPLY}" Give practical recommendations. Never claim a job, salary or hiring outcome is guaranteed. Label advice as recommendations.`;
    try {
      if (provider === "gemini" && geminiKey) {
        const model = this.config.get<string>("GEMINI_MODEL") ?? "gemini-2.0-flash";
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: `${system}\nRelevant jobs: ${jobHints.join("; ")}\nUser: ${message}` }] }] }),
        });
        if (!response.ok) throw new Error("gemini");
        const json = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[]; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } };
        const reply = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "I could not generate a recommendation just now.";
        const tokensIn = json.usageMetadata?.promptTokenCount ?? 0;
        const tokensOut = json.usageMetadata?.candidatesTokenCount ?? 0;
        await this.prisma.aiUsage.create({ data: { userId, provider: "gemini", model, tokensIn, tokensOut } });
        return { text: reply, tokensIn, tokensOut };
      }
      if (openaiKey) {
        const model = this.config.get<string>("OPENAI_MODEL") ?? "gpt-4o-mini";
        const base = this.config.get<string>("OPENAI_BASE_URL") ?? "https://api.openai.com/v1";
        const response = await fetch(`${base}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: `${message}\nRelevant jobs: ${jobHints.join("; ")}` }] }),
        });
        if (!response.ok) throw new Error("openai");
        const json = (await response.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
        const reply = json.choices?.[0]?.message?.content ?? "I could not generate a recommendation just now.";
        await this.prisma.aiUsage.create({ data: { userId, provider: "openai", model, tokensIn: json.usage?.prompt_tokens ?? 0, tokensOut: json.usage?.completion_tokens ?? 0 } });
        return { text: reply, tokensIn: json.usage?.prompt_tokens ?? 0, tokensOut: json.usage?.completion_tokens ?? 0 };
      }
    } catch {
      // Fall through to the on-device style guide so chat still works.
    }
    const guide = this.guide(message, jobHints);
    await this.prisma.aiUsage.create({ data: { userId, provider: "guide", model: "local", tokensIn: 0, tokensOut: 0 } });
    return { text: guide, tokensIn: 0, tokensOut: 0 };
  }

  private guide(message: string, jobHints: string[]) {
    if (/resume|cv/i.test(message)) return "Three quick wins for your resume: lead with a two-line summary, add numbers to recent work, and list the skills named in the job near the top. This is guidance, not a hiring guarantee.";
    if (/cover/i.test(message)) return "Start a cover letter with the role, one matching skill, and one result. Keep it under 150 words. Tell me the job title and I will shape the rest.";
    if (/interview/i.test(message)) return "Practise “Tell me about yourself” in under two minutes: education, one strength with an example, and why this role. Open Interview Practice for a timer.";
    if (/job|match|recommend|apply/i.test(message)) {
      return jobHints.length
        ? `These private-sector roles currently look closest to your profile: ${jobHints.join("; ")}. Open any of them to review the details before you apply.`
        : "No published private-sector jobs match right now. Complete your city and skills, then check Find Jobs again.";
    }
    return "I can help with private-sector jobs, your resume, cover letters and interview preparation. Ask a specific question and I will give practical next steps.";
  }
}
