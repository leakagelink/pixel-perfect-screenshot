import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(actorId: string | null, action: string, target: string, metadata: Prisma.InputJsonValue = {}): Promise<void> {
    await this.prisma.auditLog.create({
      data: { actorId: actorId ?? undefined, action, target, metadata },
    });
  }
}
