import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";

@Injectable()
export class OpportunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId?: string) {
    const items = await this.prisma.opportunity.findMany({ include: { interests: true }, orderBy: { createdAt: "desc" } });
    const users = await this.prisma.user.findMany({ where: { id: { in: items.map((item) => item.sharedById) } } });
    const names = new Map(users.map((user) => [user.id, user.name]));
    return items.filter((item) => item.status === "PUBLISHED" || item.sharedById === userId).map((item) => this.toDto(item, names.get(item.sharedById) ?? "Member", userId));
  }

  async get(id: string, userId?: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id }, include: { interests: true } });
    if (!item) return null;
    const user = await this.prisma.user.findUnique({ where: { id: item.sharedById } });
    return this.toDto(item, user?.name ?? "Member", userId);
  }

  async share(userId: string, draft: { title: string; kind: string; company: string; city: string; description: string; pay: string }) {
    if (/government|sarkari|ssc|upsc|railway/i.test(`${draft.title} ${draft.kind} ${draft.description}`)) {
      throw new BadRequestException("Government vacancies cannot be shared as transferable opportunities");
    }
    const created = await this.prisma.opportunity.create({
      data: { ...draft, sharedById: userId, status: "UNDER_REVIEW" },
      include: { interests: true },
    });
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.toDto(created, user.name, userId);
  }

  async expressInterest(userId: string, id: string) {
    const item = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!item || item.status !== "PUBLISHED") throw new NotFoundException("Opportunity is not open");
    if (!item.employerAuthorized) throw new BadRequestException("Employer approval is required before candidates can proceed");
    await this.prisma.opportunityInterest.upsert({
      where: { opportunityId_candidateId: { opportunityId: id, candidateId: userId } },
      update: {},
      create: { opportunityId: id, candidateId: userId },
    });
    return this.get(id, userId);
  }

  private toDto(
    item: { id: string; title: string; kind: string; company: string; city: string; description: string; pay: string; verified: boolean; employerAuthorized: boolean; createdAt: Date; status: string; interests: { candidateId: string; status: string }[] },
    sharedBy: string,
    userId?: string,
  ) {
    const mine = item.interests.find((interest) => interest.candidateId === userId);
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
      myInterest: mine?.status ?? null,
    };
  }
}
