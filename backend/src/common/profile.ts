import { ConsentType, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type Db = PrismaService | Prisma.TransactionClient;

export const PROFILE_INCLUDE = {
  education: true,
  experience: true,
  certifications: true,
  skills: { include: { skill: true } },
  passport: true,
} satisfies Prisma.CandidateProfileInclude;

export type FullProfile = Prisma.CandidateProfileGetPayload<{ include: typeof PROFILE_INCLUDE }>;
export interface PassportEntry { title: string; org: string; period: string; detail: string }
export interface Passport {
  name: string; headline: string; city: string; about: string; skills: string[];
  education: PassportEntry[]; experience: PassportEntry[]; certifications: PassportEntry[]; portfolio: PassportEntry[];
}

/** Consent defaults when the user has never chosen. Sharing a CV is opt-in. */
export const CONSENT_DEFAULTS: Record<ConsentType, boolean> = {
  CV_EMPLOYERS: false, CV_CONSULTANCIES: false, AI_PROCESSING: true, MARKETING: false, PROFILE_VISIBLE: true,
};

export async function consentsFor(db: Db, userId: string): Promise<Record<ConsentType, boolean>> {
  const rows = await db.consentRecord.findMany({ where: { userId }, orderBy: { recordedAt: "asc" } });
  const result = { ...CONSENT_DEFAULTS };
  for (const row of rows) result[row.type] = row.granted;
  return result;
}

/** Users whose latest choice for this consent is "granted". */
export async function consentingUsers(db: Db, type: ConsentType): Promise<string[]> {
  const rows = await db.consentRecord.findMany({ where: { type }, orderBy: { recordedAt: "asc" } });
  const latest = new Map<string, boolean>();
  for (const row of rows) latest.set(row.userId, row.granted);
  return [...latest].filter(([, granted]) => granted).map(([id]) => id);
}

export async function setConsent(db: Db, userId: string, type: ConsentType, granted: boolean): Promise<void> {
  await db.consentRecord.create({ data: { userId, type, granted, withdrawnAt: granted ? null : new Date() } });
}

const year = (date: Date | null) => (date ? String(date.getUTCFullYear()) : "");

export function experienceYears(items: { startDate: Date | null; endDate: Date | null; current: boolean }[]): number {
  const ms = items.reduce((sum, item) => {
    if (!item.startDate) return sum;
    const end = item.endDate ?? new Date();
    return sum + Math.max(0, end.getTime() - item.startDate.getTime());
  }, 0);
  return Math.round(ms / (365.25 * 86_400_000));
}

function entries(value: unknown): PassportEntry[] {
  if (!Array.isArray(value)) return [];
  return value.map((item: Partial<PassportEntry>) => ({
    title: String(item?.title ?? ""), org: String(item?.org ?? ""), period: String(item?.period ?? ""), detail: String(item?.detail ?? ""),
  }));
}

/** The stored portfolio JSON keeps free-form resume text; older rows hold only the portfolio array. */
export function storedExtras(value: unknown): { portfolio: PassportEntry[]; experience: PassportEntry[]; education: PassportEntry[]; certifications: PassportEntry[] } | null {
  if (!value || Array.isArray(value) || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  return { portfolio: entries(data.portfolio), experience: entries(data.experience), education: entries(data.education), certifications: entries(data.certifications) };
}

export function toPassport(name: string, profile: FullProfile | null): Passport {
  const extras = storedExtras(profile?.passport?.portfolio);
  return {
    name,
    headline: profile?.headline ?? "",
    city: profile?.city ?? "",
    about: profile?.about || profile?.passport?.about || "",
    skills: profile?.skills.map((item) => item.skill.name) ?? [],
    education: extras?.education ?? (profile?.education ?? []).map((item) => ({ title: item.degree || item.level, org: item.institution, period: item.graduationYear ? String(item.graduationYear) : "", detail: "" })),
    experience: extras?.experience ?? (profile?.experience ?? []).map((item) => ({
      title: item.title, org: item.company, detail: item.description,
      period: [year(item.startDate), item.current ? "Present" : year(item.endDate)].filter(Boolean).join(" – "),
    })),
    certifications: extras?.certifications ?? (profile?.certifications ?? []).map((item) => ({ title: item.name, org: item.issuer, period: item.year ? String(item.year) : "", detail: "" })),
    portfolio: extras?.portfolio ?? entries(profile?.passport?.portfolio),
  };
}

export function completionOf(p: Passport): number {
  const checks = [p.headline, p.city, p.about.length >= 30, p.skills.length >= 3, p.education.length, p.experience.length || p.portfolio.length || p.certifications.length];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export async function replaceSkills(db: Db, profileId: string, skills: string[]): Promise<void> {
  await db.candidateSkill.deleteMany({ where: { profileId } });
  for (const name of skills) {
    const skill = (await db.skill.findFirst({ where: { name: { equals: name, mode: "insensitive" } } })) ?? (await db.skill.upsert({ where: { name }, update: {}, create: { name } }));
    await db.candidateSkill.upsert({ where: { profileId_skillId: { profileId, skillId: skill.id } }, update: {}, create: { profileId, skillId: skill.id } });
  }
}

export async function refreshCompletion(db: Db, userId: string): Promise<void> {
  const profile = await db.candidateProfile.findUnique({ where: { userId }, include: PROFILE_INCLUDE });
  if (profile) await db.candidateProfile.update({ where: { id: profile.id }, data: { completionPercent: completionOf(toPassport("", profile)) } });
}

export const VERIFICATION_LABEL = { UNVERIFIED: "Pending", PENDING: "Pending", VERIFIED: "Verified", REJECTED: "Rejected" } as const;
