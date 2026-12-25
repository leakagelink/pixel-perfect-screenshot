import { BadRequestException, Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { createHash, randomBytes, randomInt } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { fromFrontendRole, toFrontendRole } from "../../common/roles";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { ComnexaService } from "../comnexa/comnexa.service";
import type { ForgotPasswordDto, ResetPasswordDto, SendOtpDto, SignInDto, SignUpDto, VerifyMobileOtpDto, VerifyOtpDto } from "./auth.dto";
import { isPlayReviewPhone, normalizeLoginPhone, PLAY_REVIEW_PHONE } from "./review-login";

const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly comnexa: ComnexaService,
  ) {}

  async sendMobileOtp(dto: SendOtpDto) {
    const phone = normalizeLoginPhone(dto.phone);
    if (isPlayReviewPhone(phone)) return this.signInPlayReviewer(phone);
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (dto.intent === "signup") {
      if (!dto.name?.trim()) throw new BadRequestException("Enter your full name");
      if (existing) throw new BadRequestException("This mobile number is already registered. Log in instead.");
    } else if (!existing) {
      throw new BadRequestException("No account found for this mobile number. Sign up first.");
    }
    const sent = await this.comnexa.sendOtp(phone);
    await this.prisma.otpChallenge.create({
      data: {
        phone,
        intent: dto.intent,
        name: dto.name?.trim() || existing?.name || null,
        comnexaId: sent.id ?? null,
        codeHash: sent.localCode ? hashToken(sent.localCode) : null,
        expiresAt: new Date(Date.now() + 10 * 60_000),
      },
    });
    return { ok: true, phone, expiresInSec: 600 };
  }

  async verifyMobileOtp(dto: VerifyMobileOtpDto) {
    const phone = normalizeLoginPhone(dto.phone);
    if (isPlayReviewPhone(phone)) return this.signInPlayReviewer(phone);
    if (!/^\d{6}$/.test(dto.code)) throw new BadRequestException("Enter the 6-digit OTP");
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, intent: dto.intent, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!challenge) throw new BadRequestException("No active OTP. Request a new code.");
    if (challenge.attempts >= 5) throw new BadRequestException("Too many OTP attempts");
    try {
      await this.comnexa.checkOtp({
        mobile: phone,
        otp: dto.code,
        id: challenge.comnexaId,
        localHash: challenge.codeHash,
        hash: hashToken,
      });
    } catch (error) {
      await this.prisma.otpChallenge.update({ where: { id: challenge.id }, data: { attempts: challenge.attempts + 1 } });
      throw error;
    }
    await this.prisma.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: new Date(), attempts: challenge.attempts + 1 } });

    if (dto.intent === "signup") {
      const taken = await this.prisma.user.findUnique({ where: { phone } });
      if (taken) throw new BadRequestException("This mobile number is already registered. Log in instead.");
      const name = (dto.name || challenge.name || "").trim();
      if (name.length < 2) throw new BadRequestException("Enter your full name");
      const user = await this.prisma.user.create({
        data: {
          phone,
          name,
          phoneVerifiedAt: new Date(),
          status: "ACTIVE",
          primaryRole: UserRole.CANDIDATE,
          roles: { create: [{ role: UserRole.CANDIDATE }, { role: UserRole.GIG_WORKER }] },
          candidateProfile: { create: {} },
          wallet: { create: {} },
          notificationPrefs: { create: {} },
        },
      });
      await this.notifications.notify(user.id, "Career Reminders", "Welcome to NearKaam", "Your mobile number is verified. Complete your profile to get better matches.");
      await this.audit.record(user.id, "auth.sign-up", user.id);
      return this.issueSession(user.id);
    }

    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) throw new BadRequestException("No account found for this mobile number. Sign up first.");
    if (user.status === "SUSPENDED" || user.status === "DELETED") throw new UnauthorizedException("Account is not active");
    await this.prisma.user.update({
      where: { id: user.id },
      data: { phoneVerifiedAt: user.phoneVerifiedAt ?? new Date(), lastLoginAt: new Date(), status: "ACTIVE", failedLoginCount: 0, lockedUntil: null },
    });
    await this.audit.record(user.id, "auth.sign-in", user.id);
    return this.issueSession(user.id);
  }

  async resendMobileOtp(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.phone) throw new BadRequestException("No mobile number on this account");
    return this.sendMobileOtp({ phone: user.phone, intent: "login" });
  }

  async signUp(dto: SignUpDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findFirst({ where: { OR: [{ email }, { phone: dto.phone }] } });
    if (existing) throw new BadRequestException("An account with this email or phone already exists");
    const role = fromFrontendRole(dto.role ?? "candidate");
    const user = await this.prisma.user.create({
      data: {
        email,
        phone: dto.phone,
        name: dto.name.trim(),
        passwordHash: await bcrypt.hash(dto.password, 12),
        primaryRole: role,
        roles: { create: [{ role }, ...(role === UserRole.CANDIDATE ? [{ role: UserRole.GIG_WORKER }] : [])] },
        candidateProfile: role === UserRole.CANDIDATE ? { create: {} } : undefined,
        wallet: { create: {} },
        notificationPrefs: { create: {} },
      },
    });
    await this.issueOtp(user.id, "email", "verify-email");
    await this.issueOtp(user.id, "sms", "verify-phone");
    await this.notifications.notify(user.id, "Career Reminders", "Welcome to KaamSetu", "Verify your email and phone to complete account setup.");
    await this.audit.record(user.id, "auth.sign-up", user.id);
    return this.issueSession(user.id);
  }

  async signIn(dto: SignInDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash) throw new UnauthorizedException("Invalid email or password");
    if (user.lockedUntil && user.lockedUntil > new Date()) throw new UnauthorizedException("Account temporarily locked. Try again later.");
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      const failed = user.failedLoginCount + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: failed, lockedUntil: failed >= 8 ? new Date(Date.now() + 15 * 60_000) : null },
      });
      throw new UnauthorizedException("Invalid email or password");
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() } });
    await this.audit.record(user.id, "auth.sign-in", user.id);
    return this.issueSession(user.id);
  }

  async refresh(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(refreshToken) } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) throw new UnauthorizedException("Refresh token is invalid");
    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    return this.issueSession(stored.userId);
  }

  async logout(userId: string) {
    await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    return { ok: true };
  }

  async requestPasswordReset(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (user) {
      const token = randomBytes(32).toString("hex");
      await this.prisma.passwordReset.create({
        data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60_000) },
      });
      if (this.config.get("NODE_ENV") !== "production") {
        // Development only: reset tokens are written to server logs when email is not configured.
        console.info(`[dev] password reset token for ${user.email}: ${token}`);
      }
    }
    return { ok: true };
  }

  async resetPassword(dto: ResetPasswordDto, userId?: string) {
    if (dto.token) {
      const record = await this.prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(dto.token) } });
      if (!record || record.usedAt || record.expiresAt < new Date()) throw new BadRequestException("Reset link is invalid or expired");
      await this.prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await bcrypt.hash(dto.password, 12) } });
      await this.prisma.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } });
      await this.prisma.refreshToken.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } });
      return { ok: true };
    }
    if (!userId) throw new UnauthorizedException("Sign in or use a reset token");
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(dto.password, 12) } });
    return { ok: true };
  }

  async verifyOtp(dto: VerifyOtpDto, userId?: string) {
    const user = userId
      ? await this.prisma.user.findUnique({ where: { id: userId } })
      : dto.email
        ? await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } })
        : null;
    if (!user) throw new BadRequestException("No account found for OTP verification");
    const otp = await this.prisma.otpCode.findFirst({
      where: { userId: user.id, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!otp) throw new BadRequestException("No active OTP. Request a new code.");
    if (otp.attempts >= 5) throw new BadRequestException("Too many OTP attempts");
    const matches = otp.codeHash === hashToken(dto.code);
    await this.prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: otp.attempts + 1, consumedAt: matches ? new Date() : null } });
    if (!matches) throw new BadRequestException("Invalid OTP");
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        phoneVerifiedAt: otp.channel === "sms" ? new Date() : user.phoneVerifiedAt,
        emailVerifiedAt: otp.channel === "email" ? new Date() : user.emailVerifiedAt,
        status: "ACTIVE",
      },
    });
    return { ok: true };
  }

  async resendOtp(userId: string, channel: "email" | "sms") {
    await this.issueOtp(userId, channel, channel === "email" ? "verify-email" : "verify-phone");
    return { ok: true };
  }

  async signInWithGoogle(idToken: string) {
    const clientId = this.config.get<string>("GOOGLE_CLIENT_ID");
    if (!clientId) throw new ServiceUnavailableException("Google sign-in is not configured");
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!response.ok) throw new UnauthorizedException("Google token could not be verified");
    const payload = (await response.json()) as { aud?: string; email?: string; sub?: string; name?: string; email_verified?: string };
    if (payload.aud !== clientId || !payload.email || !payload.sub) throw new UnauthorizedException("Google token is invalid");
    const email = payload.email.toLowerCase();
    let user = await this.prisma.user.findFirst({ where: { OR: [{ googleId: payload.sub }, { email }] } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          name: payload.name ?? email,
          googleId: payload.sub,
          emailVerifiedAt: payload.email_verified === "true" ? new Date() : null,
          status: "ACTIVE",
          primaryRole: UserRole.CANDIDATE,
          roles: { create: [{ role: UserRole.CANDIDATE }, { role: UserRole.GIG_WORKER }] },
          candidateProfile: { create: {} },
          wallet: { create: {} },
          notificationPrefs: { create: {} },
        },
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({ where: { id: user.id }, data: { googleId: payload.sub } });
    }
    return this.issueSession(user.id);
  }

  async setRole(userId: string, role: string) {
    const mapped = fromFrontendRole(role);
    await this.prisma.userRoleAssignment.upsert({
      where: { userId_role: { userId, role: mapped } },
      update: {},
      create: { userId, role: mapped },
    });
    await this.prisma.user.update({ where: { id: userId }, data: { primaryRole: mapped } });
    if (mapped === UserRole.CANDIDATE) {
      await this.prisma.candidateProfile.upsert({ where: { userId }, update: {}, create: { userId } });
    }
    if (mapped === UserRole.PUBLISHER) {
      const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
      await this.prisma.publisherProfile.upsert({ where: { userId }, update: {}, create: { userId, displayName: user.name } });
    }
    return this.me(userId);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { roles: true, memberships: { where: { status: "ACTIVE" }, include: { plan: true }, orderBy: { expiresOn: "desc" }, take: 1 } },
    });
    const membership = user.memberships[0];
    const planId = membership && membership.expiresOn && membership.expiresOn > new Date() ? membership.planId : "free";
    return {
      id: user.id,
      name: user.name,
      email: user.email ?? "",
      phone: user.phone,
      role: toFrontendRole(user.primaryRole),
      roles: user.roles.map((entry) => toFrontendRole(entry.role)),
      emailVerified: Boolean(user.emailVerifiedAt),
      phoneVerified: Boolean(user.phoneVerifiedAt),
      planId,
      status: user.status,
    };
  }

  private async issueOtp(userId: string, channel: "email" | "sms", purpose: string) {
    const code = String(randomInt(100000, 999999));
    await this.prisma.otpCode.create({
      data: { userId, channel, purpose, codeHash: hashToken(code), expiresAt: new Date(Date.now() + 10 * 60_000) },
    });
    if (this.config.get("NODE_ENV") !== "production") {
      console.info(`[dev] ${channel} OTP for user ${userId}: ${code}`);
    }
  }

  private async signInPlayReviewer(phone: string) {
    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone: PLAY_REVIEW_PHONE,
          name: "Play Reviewer",
          phoneVerifiedAt: new Date(),
          status: "ACTIVE",
          primaryRole: UserRole.CANDIDATE,
          roles: { create: [{ role: UserRole.CANDIDATE }, { role: UserRole.GIG_WORKER }] },
          candidateProfile: { create: {} },
          wallet: { create: {} },
          notificationPrefs: { create: {} },
        },
      });
    } else if (user.status !== "ACTIVE") {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { status: "ACTIVE", phoneVerifiedAt: user.phoneVerifiedAt ?? new Date(), failedLoginCount: 0, lockedUntil: null },
      });
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), phoneVerifiedAt: user.phoneVerifiedAt ?? new Date() },
    });
    await this.audit.record(user.id, "auth.play-review-sign-in", user.id);
    return { ok: true as const, phone: PLAY_REVIEW_PHONE, skipOtp: true as const, ...(await this.issueSession(user.id)) };
  }

  private async issueSession(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email ?? "", role: user.primaryRole });
    const refreshToken = randomBytes(48).toString("hex");
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + 30 * 86_400_000) },
    });
    return { accessToken, refreshToken, user: await this.me(userId) };
  }
}
