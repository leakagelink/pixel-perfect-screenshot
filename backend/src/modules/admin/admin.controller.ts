import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles, type AuthUser } from "../../common/auth.decorators";
import { AdminService } from "./admin.service";

@ApiTags("admin")
@ApiBearerAuth()
@Controller()
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/metrics") metrics() { return this.admin.metrics(); }
  @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/analytics/growth") growth() { return this.admin.growthSeries(); }
  @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/jobs/:id/approve") approveJob(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.admin.act(user.id, "jobs", id, "approve", ""); }
  @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/gigs/:id/approve") approveGig(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.admin.act(user.id, "gigs", id, "approve", ""); }
  @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/opportunities/:id/approve") approveOpportunity(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.admin.act(user.id, "opportunities", id, "approve", ""); }
  @Roles("ADMIN", "SUPER_ADMIN") @Post("admin/payouts/:id") processPayout(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { status: "PROCESSING" | "PAID" | "REJECTED" | "FAILED" }) {
    return this.admin.processPayout(id, body.status);
  }
  @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Post("admin/:section/:id/action")
  act(@CurrentUser() user: AuthUser, @Param("section") section: string, @Param("id") id: string, @Body() body: { action?: string; note?: string }) {
    return this.admin.act(user.id, section, id, body.action ?? "", body.note ?? "");
  }
  @Roles("ADMIN", "SUPER_ADMIN", "MODERATOR") @Get("admin/:section") dataset(@Param("section") section: string) { return this.admin.dataset(section); }
}
