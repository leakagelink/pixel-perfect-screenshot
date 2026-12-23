import { Controller, Get } from "@nestjs/common";
import { Public } from "./common/auth.decorators";
import { PrismaService } from "./prisma/prisma.service";

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get("health")
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: "ok", service: "kaamsetu-api" };
  }
}
