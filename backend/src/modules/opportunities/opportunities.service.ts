import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { assertPrivateContent, isAllowedOpportunity } from "../../common/listing-policy";
import { oneOf, text } from "../../common/validate";
import { NotificationsService } from "../notifications/notifications.service";

const INTERESTS = ["Interest sent", "Employer reviewing", "Shortlisted", "Not selected"] as const;
const KINDS = ["Employee Referral", "Local Hiring", "Temporary Job", "Part-Time", "Freelance", "Paid Internship"] as const;

@Injectable()
export class OpportunitiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(userId?: string) {
    const items = await this.prisma.opportunity.findMany({ include: { interests: true }, orderBy: { createdAt: "desc" } });
    const users = await this.prisma.user.findMany({ where: { id: { in: items.map((item) => item.sharedById) } } });
    const names = new Map(users.map((user) => [user.id, user.name]));
    return items.filter((item) => (item.status === "PUBLISHED" || item.sharedById === userId) && isAllowedOpportunity(item)).map((item) => this.toDto(item, names.get(item.sharedById) ?? "Member", userId));
  }

  async get(id: string, userId?: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id }, include: { interests: true } });
    if (!item || !isAllowedOpportunity(item)) return null;
    const user = await this.prisma.user.findUnique({ where: { id: item.sharedById } });
    return this.toDto(item, user?.name ?? "Member", userId);
  }

  async share(userId: string, draft: { title: string; kind: string; company: string; city: string; description: string; pay: string }) {
    const title = text(draft.title, "Title", { min: 4, max: 100 });
    const kind = oneOf(draft.kind, KINDS, "Category");
    const company = text(draft.company, "Company", { min: 2, max: 100 });
    const city = text(draft.city, "City", { min: 2, max: 80 });
    const description = text(draft.description, "Description", { min: 20, max: 2000 });
    const pay = text(draft.pay, "Pay", { min: 1, max: 80 });
    assertPrivateContent([title, company, kind], [description, pay]);
    const created = await this.prisma.opportunity.create({
      data: { title, kind, company, city, description, pay, sharedById: userId, status: "UNDER_REVIEW" },
      include: { interests: true },
    });
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.toDto(created, user.name, userId);
  }

  async expressInterest(userId: string, id: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!item || item.status !== "PUBLISHED" || !isAllowedOpportunity(item)) throw new NotFoundException("Opportunity is not open");
    if (!item.employerAuthorized) throw new BadRequestException("Employer approval is required before candidates can proceed");
    if (item.sharedById === userId) throw new BadRequestException("You cannot express interest in your own post");
    await this.prisma.opportunityInterest.upsert({
      where: { opportunityId_candidateId: { opportunityId: id, candidateId: userId } },
      update: {},
      create: { opportunityId: id, candidateId: userId },
    });
    await this.notifications.notify(item.sharedById, "Application Updates", "New interest", `Someone expressed interest in ${item.title}.`);
    return this.get(id, userId);
  }

  async interests(userId: string, id: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!item || item.sharedById !== userId) throw new NotFoundException("Opportunity not found");
    const rows = await this.prisma.opportunityInterest.findMany({ where: { opportunityId: id }, orderBy: { createdAt: "desc" } });
    const users = await this.prisma.user.findMany({
      where: { id: { in: rows.map((row) => row.candidateId) } },
      include: { candidateProfile: true },
    });
    const byId = new Map(users.map((user) => [user.id, user]));
    return rows.map((row) => {
      const user = byId.get(row.candidateId);
      return {
        id: row.id,
        name: user?.name ?? "Candidate",
        headline: user?.candidateProfile?.headline ?? "",
        city: user?.candidateProfile?.city ?? "",
        phone: user?.phone ?? "",
        status: row.status,
        date: isoDate(row.createdAt),
      };
    });
  }

  async setInterestStatus(userId: string, id: string, interestId: string, statusValue: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!item || item.sharedById !== userId) throw new NotFoundException("Opportunity not found");
    const status = oneOf(statusValue, INTERESTS, "Status");
    const interest = await this.prisma.opportunityInterest.findFirst({ where: { id: interestId, opportunityId: id } });
    if (!interest) throw new NotFoundException("Interest not found");
    await this.prisma.opportunityInterest.update({ where: { id: interestId }, data: { status } });
    await this.notifications.notify(interest.candidateId, "Application Updates", "Interest update", `${item.title} is now ${status}.`);
    return this.interests(userId, id);
  }

  private toDto(
    item: { id: string; title: string; kind: string; company: string; city: string; description: string; pay: string; verified: boolean; employerAuthorized: boolean; createdAt: Date; status: string; sharedById: string; interests: { candidateId: string; status: string }[] },
    sharedBy: string,
    userId?: string,
  ) {
    const myInterest = item.interests.find((interest) => interest.candidateId === userId);
    return {
      id: item.id,
      title: item.title,
      kind: item.kind,
      company: item.company,
      city: item.city,
      sharedBy,
      verified: item.verified,
      employerAuthorized: item.employerAuthorized,
      postedOn: isoDate(item.createdAt),
      description: item.description,
      pay: item.pay,
      status: item.status === "PUBLISHED" ? "Open" : item.status === "UNDER_REVIEW" || item.status === "SUBMITTED" ? "Under review" : "Closed",
      interested: item.interests.length,
      myInterest: myInterest?.status ?? null,
      mine: Boolean(userId && item.sharedById === userId),
    };
  }
}
