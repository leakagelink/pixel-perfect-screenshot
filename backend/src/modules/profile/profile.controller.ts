import { Body, Controller, Delete, Get, Patch, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { memoryStorage } from "multer";
import { CurrentUser, type AuthUser } from "../../common/auth.decorators";
import { PrismaService } from "../../prisma/prisma.service";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";

@ApiTags("profile")
@ApiBearerAuth()
@Controller("me")
export class ProfileController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("profile")
  async profile(@CurrentUser() user: AuthUser) {
    return this.prisma.user.findUnique({
      where: { id: user.id },
      include: { candidateProfile: { include: { education: true, experience: true, skills: { include: { skill: true } }, resumes: true } }, notificationPrefs: true, consents: true },
    });
  }

  @Patch("profile")
  async update(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    if (typeof body.name === "string") await this.prisma.user.update({ where: { id: user.id }, data: { name: body.name } });
    const profile = await this.prisma.candidateProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
    await this.prisma.candidateProfile.update({
      where: { id: profile.id },
      data: {
        city: typeof body.city === "string" ? body.city : undefined,
        headline: typeof body.headline === "string" ? body.headline : undefined,
        expectedSalary: typeof body.expectedSalary === "number" ? body.expectedSalary : undefined,
        preferredWorkMode: typeof body.workMode === "string" ? body.workMode : undefined,
        profileVisible: typeof body.profileVisible === "boolean" ? body.profileVisible : undefined,
        showSalary: typeof body.showSalary === "boolean" ? body.showSalary : undefined,
      },
    });
    return this.profile(user);
  }

  @Post("onboarding")
  async onboarding(@CurrentUser() user: AuthUser, @Body() body: {
    fullName: string; phone: string; city: string; qualification: string; institute: string; passingYear: string;
    fresher: boolean; lastRole: string; lastCompany: string; experienceYears: number; skills: string[]; locations: string[];
    expectedSalary: number; resumeFileName: string | null; jobTypes: string[]; workMode: string; openToGigs: boolean;
  }) {
    await this.prisma.user.update({ where: { id: user.id }, data: { name: body.fullName, phone: body.phone } });
    const profile = await this.prisma.candidateProfile.upsert({
      where: { userId: user.id },
      update: {
        city: body.city, educationLevel: body.qualification, expectedSalary: body.expectedSalary, preferredLocations: body.locations,
        preferredJobTypes: body.jobTypes, preferredWorkMode: body.workMode, openToGigs: body.openToGigs, completionPercent: 80,
      },
      create: {
        userId: user.id, city: body.city, educationLevel: body.qualification, expectedSalary: body.expectedSalary, preferredLocations: body.locations,
        preferredJobTypes: body.jobTypes, preferredWorkMode: body.workMode, openToGigs: body.openToGigs, completionPercent: 80,
      },
    });
    await this.prisma.education.deleteMany({ where: { profileId: profile.id } });
    await this.prisma.education.create({ data: { profileId: profile.id, level: body.qualification, institution: body.institute, graduationYear: Number(body.passingYear) || null } });
    if (!body.fresher) {
      await this.prisma.workExperience.deleteMany({ where: { profileId: profile.id } });
      await this.prisma.workExperience.create({ data: { profileId: profile.id, title: body.lastRole, company: body.lastCompany, current: true } });
    }
    for (const name of body.skills) {
      const skill = await this.prisma.skill.upsert({ where: { name }, update: {}, create: { name } });
      await this.prisma.candidateSkill.upsert({ where: { profileId_skillId: { profileId: profile.id, skillId: skill.id } }, update: {}, create: { profileId: profile.id, skillId: skill.id } });
    }
    if (body.resumeFileName) {
      await this.prisma.resume.create({ data: { profileId: profile.id, fileName: body.resumeFileName } });
    }
    return this.profile(user);
  }

  @Post("consents")
  async consent(@CurrentUser() user: AuthUser, @Body() body: { type: "CV_EMPLOYERS" | "CV_CONSULTANCIES" | "AI_PROCESSING" | "MARKETING" | "PROFILE_VISIBLE"; granted: boolean }) {
    return this.prisma.consentRecord.create({ data: { userId: user.id, type: body.type, granted: body.granted, withdrawnAt: body.granted ? null : new Date() } });
  }

  @Post("resume")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadResume(@CurrentUser() user: AuthUser, @UploadedFile() file: Express.Multer.File) {
    if (!file) return { ok: false };
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.mimetype)) return { ok: false, message: "Only PDF or Word resumes are allowed" };
    const key = `resumes/${user.id}/${randomUUID()}-${file.originalname}`;
    const root = process.env.FILE_STORAGE_DIR ?? join(process.cwd(), "storage");
    mkdirSync(join(root, "resumes", user.id), { recursive: true });
    writeFileSync(join(root, key), file.buffer);
    const stored = await this.prisma.storedFile.create({
      data: { ownerId: user.id, purpose: "resume", originalName: file.originalname, mimeType: file.mimetype, sizeBytes: file.size, storageKey: key, private: true },
    });
    const profile = await this.prisma.candidateProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
    await this.prisma.resume.create({ data: { profileId: profile.id, fileId: stored.id, fileName: file.originalname } });
    return { id: stored.id, fileName: file.originalname };
  }

  @Delete("account")
  async deleteAccount(@CurrentUser() user: AuthUser) {
    await this.prisma.user.update({ where: { id: user.id }, data: { status: "DELETED", deletedAt: new Date(), email: `deleted-${user.id}@invalid.local`, phone: null } });
    await this.prisma.refreshToken.updateMany({ where: { userId: user.id }, data: { revokedAt: new Date() } });
    return { ok: true };
  }

  @Post("employer")
  async employer(@CurrentUser() user: AuthUser, @Body() body: { companyName: string; industry: string; city: string; about?: string }) {
    const company = await this.prisma.company.create({
      data: { name: body.companyName, initials: body.companyName.slice(0, 2).toUpperCase(), industry: body.industry, city: body.city, about: body.about ?? "" },
    });
    await this.prisma.employerProfile.upsert({
      where: { userId: user.id },
      update: { companyId: company.id },
      create: { userId: user.id, companyId: company.id },
    });
    return company;
  }

  @Post("consultancy")
  async consultancy(@CurrentUser() user: AuthUser, @Body() body: { name: string; city: string; about?: string }) {
    return this.prisma.consultancyProfile.upsert({
      where: { userId: user.id },
      update: { name: body.name, city: body.city, about: body.about ?? "" },
      create: { userId: user.id, name: body.name, city: body.city, about: body.about ?? "" },
    });
  }

  @Post("bank-account")
  async bank(@CurrentUser() user: AuthUser, @Body() body: { accountHolder: string; accountNumber: string; ifsc: string; upiId?: string }) {
    return this.prisma.bankAccount.create({
      data: { userId: user.id, accountHolder: body.accountHolder, accountLast4: body.accountNumber.slice(-4), ifsc: body.ifsc, upiId: body.upiId },
    });
  }

  @Post("support")
  async support(@CurrentUser() user: AuthUser, @Body() body: { topic: string; body: string }) {
    return this.prisma.supportTicket.create({ data: { userId: user.id, topic: body.topic, body: body.body } });
  }
}
