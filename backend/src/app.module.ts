import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { JwtAuthGuard } from "./common/jwt-auth.guard";
import { HealthController } from "./health.controller";
import { AuthModule } from "./modules/auth/auth.module";
import { JobsController } from "./modules/jobs/jobs.controller";
import { JobsService } from "./modules/jobs/jobs.service";
import { GigsController } from "./modules/gigs/gigs.controller";
import { GigsService } from "./modules/gigs/gigs.service";
import { WalletController } from "./modules/wallet/wallet.controller";
import { WalletService } from "./modules/wallet/wallet.service";
import { CommunityService } from "./modules/community/community.service";
import { OpportunitiesService } from "./modules/opportunities/opportunities.service";
import { CareerService } from "./modules/career/career.service";
import { AiService } from "./modules/ai/ai.service";
import { MembershipService } from "./modules/membership/membership.service";
import { NotificationsService } from "./modules/notifications/notifications.service";
import { AdminService } from "./modules/admin/admin.service";
import { AdminSettingsController } from "./modules/admin/admin-settings.controller";
import { ComnexaService } from "./modules/comnexa/comnexa.service";
import { AuditService } from "./modules/audit/audit.service";
import { PlatformController } from "./modules/platform/platform.controller";
import { ProfileController } from "./modules/profile/profile.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { AdminController } from "./modules/admin/admin.controller";
import { CareerController } from "./modules/career/career.controller";
import { CommunityController } from "./modules/community/community.controller";
import { RecruitmentController } from "./modules/recruitment/recruitment.controller";
import { RecruitmentService } from "./modules/recruitment/recruitment.service";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: [".env", "../.env"] }),
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: 120 }] }),
    PrismaModule,
    AuthModule,
  ],
  controllers: [HealthController, JobsController, GigsController, WalletController, PlatformController, ProfileController, AdminSettingsController, AdminController, CareerController, CommunityController, RecruitmentController],
  providers: [
    RecruitmentService,
    JobsService,
    GigsService,
    WalletService,
    CommunityService,
    OpportunitiesService,
    CareerService,
    AiService,
    MembershipService,
    NotificationsService,
    AdminService,
    AuditService,
    ComnexaService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
