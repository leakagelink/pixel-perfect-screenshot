import { Body, Controller, Get, Param, Patch, Post, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles, type AuthUser } from "../../common/auth.decorators";
import { RecruitmentService } from "./recruitment.service";

@ApiTags("recruitment")
@ApiBearerAuth()
@Controller()
export class RecruitmentController {
  constructor(private readonly recruitment: RecruitmentService) {}

  @Roles("EMPLOYER", "CONSULTANCY") @Get("recruitment/candidates")
  candidates(@CurrentUser() user: AuthUser) { return this.recruitment.candidates(user.id, user.role); }

  @Roles("EMPLOYER", "CONSULTANCY") @Patch("recruitment/candidates/:id/stage")
  stage(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { stage?: unknown; feedback?: unknown }) {
    return this.recruitment.setStage(user.id, user.role, id, body.stage, body.feedback);
  }

  @Roles("EMPLOYER", "CONSULTANCY") @Get("recruitment/candidates/:id/resume")
  resume(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.recruitment.resume(user.id, user.role, id); }

  @Roles("EMPLOYER", "CONSULTANCY") @Get("recruitment/interviews")
  interviews(@CurrentUser() user: AuthUser) { return this.recruitment.interviews(user.id, user.role); }

  @Roles("EMPLOYER", "CONSULTANCY") @Post("recruitment/interviews")
  schedule(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.recruitment.scheduleInterview(user.id, user.role, body);
  }

  @Roles("EMPLOYER", "CONSULTANCY") @Patch("recruitment/interviews/:id")
  updateInterview(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.recruitment.updateInterview(user.id, user.role, id, body);
  }

  @Roles("CONSULTANCY") @Get("consultancy/profile")
  profile(@CurrentUser() user: AuthUser) { return this.recruitment.consultancyProfile(user.id); }

  @Roles("CONSULTANCY") @Put("consultancy/profile")
  saveProfile(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.recruitment.saveConsultancy(user.id, body);
  }

  @Roles("CONSULTANCY") @Get("consultancy/requirements")
  requirements(@CurrentUser() user: AuthUser) { return this.recruitment.requirements(user.id); }

  @Roles("CONSULTANCY") @Post("consultancy/requirements")
  addRequirement(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.recruitment.addRequirement(user.id, body);
  }

  @Roles("CONSULTANCY") @Patch("consultancy/requirements/:id")
  setRequirement(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { status?: unknown }) {
    return this.recruitment.setRequirementStatus(user.id, id, body.status);
  }

  @Roles("CONSULTANCY") @Get("consultancy/notes")
  notes(@CurrentUser() user: AuthUser) { return this.recruitment.notes(user.id); }

  @Roles("CONSULTANCY") @Post("consultancy/notes")
  addNote(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.recruitment.addNote(user.id, body);
  }
}
