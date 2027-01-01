import { Body, Controller, Get, Param, Post, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/auth.decorators";
import { JobsService } from "./jobs.service";

@ApiTags("jobs")
@Controller()
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Public() @Get("jobs") list(@CurrentUser() user?: AuthUser) { return this.jobs.list(user?.id); }
  @Public() @Get("jobs/:id") get(@Param("id") id: string, @CurrentUser() user?: AuthUser) { return this.jobs.get(id, user?.id); }
  @Public() @Get("companies") companies() { return this.jobs.listCompanies(); }
  @Public() @Get("companies/:id") company(@Param("id") id: string) { return this.jobs.getCompany(id); }

  @ApiBearerAuth() @Get("me/applications") applications(@CurrentUser() user: AuthUser) { return this.jobs.listApplications(user.id); }
  @ApiBearerAuth() @Get("me/interviews") interviews(@CurrentUser() user: AuthUser) { return this.jobs.listInterviews(user.id); }
  @ApiBearerAuth() @Get("me/saved-jobs") saved(@CurrentUser() user: AuthUser) { return this.jobs.listSavedIds(user.id); }
  @ApiBearerAuth() @Post("me/saved-jobs") toggleSaved(@CurrentUser() user: AuthUser, @Body() body: { jobId: string }) { return this.jobs.toggleSaved(user.id, body.jobId); }
  @ApiBearerAuth() @Post("jobs/:id/applications") apply(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { coverNote?: string }) {
    return this.jobs.apply(user.id, id, body.coverNote ?? "");
  }
  @ApiBearerAuth() @Post("me/applications/:id/withdraw") withdraw(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.jobs.withdraw(user.id, id); }

  @ApiBearerAuth() @Roles("EMPLOYER") @Get("employer/company") employerCompany(@CurrentUser() user: AuthUser) { return this.jobs.employerCompany(user.id); }
  @ApiBearerAuth() @Roles("EMPLOYER") @Put("employer/company") saveCompany(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.jobs.saveCompany(user.id, body);
  }
  @ApiBearerAuth() @Roles("EMPLOYER") @Get("employer/jobs") employerJobs(@CurrentUser() user: AuthUser) { return this.jobs.employerJobs(user.id); }
  @ApiBearerAuth() @Roles("EMPLOYER") @Post("employer/jobs") createJob(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.jobs.createJob(user.id, body);
  }
  @ApiBearerAuth() @Roles("EMPLOYER") @Post("employer/jobs/:id/status") setJobOpen(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { open?: unknown },
  ) {
    return this.jobs.setJobOpen(user.id, id, body.open);
  }
}
