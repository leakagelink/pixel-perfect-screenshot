import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { aiDailyLimit, type PlanId } from "../membership/entitlements";
import { JobsService } from "../jobs/jobs.service";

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
    return messages.map((item) => ({ id: item.id, from: item.fromRole === "user" ? "user" : "agent", text: item.text, ...(item.jobIds.length ? { jobIds: item.jobIds } : {}) }));
  }

  async send(userId: string, text: string, planId: PlanId) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const used = await this.prisma.aiUsage.count({ where: { userId, createdAt: { gte: start } } });
    if (used >= aiDailyLimit(planId)) throw new ServiceUnavailableException("Daily AI usage limit reached for your plan");
    const session = await this.ensureSession(userId);
    await this.prisma.aiMessage.create({ data: { sessionId: session.id, fromRole: "user", text } });
    const jobs = await this.jobs.list(userId);
    const top = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
    const reply = await this.complete(userId, text, top.map((job) => `${job.title} at ${job.company}`));
    await this.prisma.aiMessage.create({
      data: { sessionId: session.id, fromRole: "agent", text: reply.text, jobIds: /job|match|recommend|apply/i.test(text) ? top.map((job) => job.id) : [], tokensIn: reply.tokensIn, tokensOut: reply.tokensOut },
    });
    return this.history(userId);
  }

  async clear(userId: string) {
    const session = await this.ensureSession(userId);
    await this.prisma.aiMessage.deleteMany({ where: { sessionId: session.id } });
    return this.history(userId);
  }

  private async ensureSession(userId: string) {
    const existing = await this.prisma.aiSession.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } });
    return existing ?? this.prisma.aiSession.create({ data: { userId } });
  }

  private async complete(userId: string, text: string, jobHints: string[]) {
    const geminiKey = this.config.get<string>("GEMINI_API_KEY");
    const openaiKey = this.config.get<string>("OPENAI_API_KEY");
    const provider = this.config.get<string>("AI_PROVIDER") ?? "gemini";
    const system = "You are KaamSetu's career assistant for India. Give practical recommendations. Never claim a job, salary or hiring outcome is guaranteed. Label advice as recommendations.";
    if (provider === "gemini" && geminiKey) {
      const model = this.config.get<string>("GEMINI_MODEL") ?? "gemini-2.0-flash";
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: `${system}\nRelevant jobs: ${jobHints.join("; ")}\nUser: ${text}` }] }] }),
      });
      if (!response.ok) throw new ServiceUnavailableException("AI provider request failed");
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
        body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: `${text}\nRelevant jobs: ${jobHints.join("; ")}` }] }),
      });
      if (!response.ok) throw new ServiceUnavailableException("AI provider request failed");
      const json = (await response.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
      const reply = json.choices?.[0]?.message?.content ?? "I could not generate a recommendation just now.";
      await this.prisma.aiUsage.create({ data: { userId, provider: "openai", model, tokensIn: json.usage?.prompt_tokens ?? 0, tokensOut: json.usage?.completion_tokens ?? 0 } });
      return { text: reply, tokensIn: json.usage?.prompt_tokens ?? 0, tokensOut: json.usage?.completion_tokens ?? 0 };
    }
    throw new ServiceUnavailableException("AI provider is not configured. Set GEMINI_API_KEY or OPENAI_API_KEY.");
  }
}
