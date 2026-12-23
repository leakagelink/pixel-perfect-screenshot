import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomInt } from "crypto";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

export type ComnexaChannel = "sms" | "whatsapp" | "voice";

export interface ComnexaConfig {
  apiKey: string;
  channel: ComnexaChannel;
  enabled: boolean;
  baseUrl: string;
}

export interface ComnexaPublicConfig {
  enabled: boolean;
  channel: ComnexaChannel;
  baseUrl: string;
  apiKeySet: boolean;
  apiKeyHint: string;
}

const SETTING_KEY = "comnexa";
const DEFAULT_BASE = "https://comnexaapi.com/api/v1";

@Injectable()
export class ComnexaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async getConfig(): Promise<ComnexaConfig> {
    const row = await this.prisma.platformSetting.findUnique({ where: { key: SETTING_KEY } });
    const stored = (row?.value ?? {}) as Partial<ComnexaConfig>;
    const channel = stored.channel === "whatsapp" || stored.channel === "voice" ? stored.channel : "sms";
    return {
      apiKey: stored.apiKey || this.config.get<string>("COMNEXA_API_KEY") || "",
      channel,
      enabled: stored.enabled ?? true,
      baseUrl: (stored.baseUrl || this.config.get<string>("COMNEXA_BASE_URL") || DEFAULT_BASE).replace(/\/$/, ""),
    };
  }

  async getPublicConfig(): Promise<ComnexaPublicConfig> {
    const current = await this.getConfig();
    return {
      enabled: current.enabled,
      channel: current.channel,
      baseUrl: current.baseUrl,
      apiKeySet: Boolean(current.apiKey),
      apiKeyHint: current.apiKey ? `****${current.apiKey.slice(-4)}` : "",
    };
  }

  async updateConfig(input: { apiKey?: string; channel?: string; enabled?: boolean; baseUrl?: string }) {
    const current = await this.getConfig();
    const channel = input.channel === "whatsapp" || input.channel === "voice" || input.channel === "sms" ? input.channel : current.channel;
    const next: ComnexaConfig = {
      apiKey: input.apiKey?.trim() ? input.apiKey.trim() : current.apiKey,
      channel,
      enabled: input.enabled ?? current.enabled,
      baseUrl: (input.baseUrl?.trim() || current.baseUrl).replace(/\/$/, ""),
    };
    await this.prisma.platformSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: next as unknown as Prisma.InputJsonValue },
      create: { key: SETTING_KEY, value: next as unknown as Prisma.InputJsonValue },
    });
    return this.getPublicConfig();
  }

  async sendOtp(mobile: string): Promise<{ id?: string; localCode?: string }> {
    const current = await this.getConfig();
    if (!current.enabled) throw new ServiceUnavailableException("Mobile OTP is turned off");
    if (!current.apiKey) {
      if (this.config.get("NODE_ENV") === "production") {
        throw new ServiceUnavailableException("Comnexa API is not configured");
      }
      const localCode = String(randomInt(100000, 1000000));
      console.info(`[dev] Comnexa is not configured. Local OTP for ${mobile}: ${localCode}`);
      return { localCode };
    }
    const payload = await this.request("/otp/send", { mobile, channel: current.channel });
    return { id: typeof payload.id === "string" ? payload.id : undefined };
  }

  async checkOtp(input: { mobile: string; otp: string; id?: string | null; localHash?: string | null; hash: (value: string) => string }) {
    const current = await this.getConfig();
    if (!current.apiKey) {
      if (!input.localHash || input.hash(input.otp) !== input.localHash) {
        throw new BadRequestException("Invalid OTP");
      }
      return;
    }
    const body: Record<string, string> = { otp: input.otp, mobile: input.mobile };
    if (input.id) body.id = input.id;
    const payload = await this.request("/otp/check", body);
    if (payload.status && payload.status !== "verified") {
      throw new BadRequestException("Invalid OTP");
    }
  }

  private async request(path: string, body: Record<string, string>) {
    const current = await this.getConfig();
    const response = await fetch(`${current.baseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${current.apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; message?: string; id?: string; status?: string };
    if (!response.ok) {
      const message = payload.error || payload.message || "Comnexa request failed";
      if (response.status === 401) throw new ServiceUnavailableException("Comnexa API key is missing or invalid");
      if (response.status === 402) throw new ServiceUnavailableException("Comnexa wallet cannot pay for this OTP");
      if (response.status === 403) throw new ServiceUnavailableException("Comnexa OTP is turned off");
      throw new BadRequestException(message);
    }
    return payload;
  }
}
