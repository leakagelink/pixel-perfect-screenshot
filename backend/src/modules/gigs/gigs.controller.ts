import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/auth.decorators";
import { GigsService } from "./gigs.service";

@ApiTags("gigs")
@Controller()
export class GigsController {
  constructor(private readonly gigs: GigsService) {}

  @Public() @Get("gigs") list() { return this.gigs.list(); }
  @Public() @Get("gigs/:id") get(@Param("id") id: string) { return this.gigs.get(id); }
  @ApiBearerAuth() @Post("gigs/:id/accept") accept(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.gigs.accept(user.id, id); }
  @ApiBearerAuth() @Get("me/tasks") mine(@CurrentUser() user: AuthUser) { return this.gigs.myTasks(user.id); }
  @ApiBearerAuth() @Get("me/tasks/:id") task(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.gigs.myTask(user.id, id); }
  @ApiBearerAuth() @Post("me/tasks/:id/submission") submit(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { note: string; files: string[] }) {
    return this.gigs.submit(user.id, id, body.note ?? "", body.files ?? []);
  }
  @ApiBearerAuth() @Post("me/tasks/:id/dispute") dispute(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { reason?: string }) {
    return this.gigs.dispute(user.id, id, body.reason);
  }

  @ApiBearerAuth() @Roles("PUBLISHER", "EMPLOYER") @Get("publisher/tasks") publisherTasks(@CurrentUser() user: AuthUser) { return this.gigs.publisherTasks(user.id); }
  @ApiBearerAuth() @Roles("PUBLISHER", "EMPLOYER") @Post("publisher/tasks") create(@CurrentUser() user: AuthUser, @Body() body: { title: string; category: string; description: string; budget: number; workersNeeded: number; deadline: string; requirements: string; city?: string }) {
    return this.gigs.createTask(user.id, body);
  }
  @ApiBearerAuth() @Roles("PUBLISHER", "EMPLOYER") @Get("publisher/submissions") submissions(@CurrentUser() user: AuthUser) { return this.gigs.submissions(user.id); }
  @ApiBearerAuth() @Roles("PUBLISHER", "EMPLOYER") @Post("publisher/submissions/:id/review") review(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { decision: "Approved" | "Rejected" | "Disputed"; feedback: string },
  ) {
    return this.gigs.review(user.id, id, body.decision, body.feedback ?? "");
  }
}
