import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, type AuthUser } from "../../common/auth.decorators";
import { AiService } from "../ai/ai.service";
import type { PlanId } from "../membership/entitlements";
import { MembershipService } from "../membership/membership.service";
import { CareerService } from "./career.service";

@ApiTags("career")
@Controller()
export class CareerController {
  constructor(
    private readonly career: CareerService,
    private readonly ai: AiService,
    private readonly membership: MembershipService,
  ) {}

  @ApiBearerAuth() @Get("me/assessments") assessments(@CurrentUser() user: AuthUser) { return this.career.assessments(user.id); }
  @ApiBearerAuth() @Get("me/assessments/:id/questions") assessmentQuestions(@Param("id") id: string) { return this.career.assessmentQuestions(id); }
  @ApiBearerAuth() @Post("me/assessments/:id/submit") submitAssessment(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { answers: number[] }) {
    return this.career.submitAssessment(user.id, id, body.answers ?? []);
  }
  @ApiBearerAuth() @Get("me/career-diagnosis") diagnosis(@CurrentUser() user: AuthUser) { return this.career.diagnosis(user.id); }
  @Public() @Get("salary-benchmarks") salary() { return this.career.salaryBenchmarks(); }
  @ApiBearerAuth() @Get("me/cv-distribution") cv(@CurrentUser() user: AuthUser) { return this.career.cvDistribution(user.id); }
  @ApiBearerAuth() @Get("me/rejections") rejections(@CurrentUser() user: AuthUser) { return this.career.rejections(user.id); }
  @ApiBearerAuth() @Get("me/passport") passport(@CurrentUser() user: AuthUser) { return this.career.passport(user.id); }
  @ApiBearerAuth() @Put("me/passport") savePassport(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) { return this.career.savePassport(user.id, body); }
  @Public() @Get("interview-questions") questions() { return this.career.interviewQuestions(); }
  @ApiBearerAuth() @Get("me/interview-practice") practice(@CurrentUser() user: AuthUser) { return this.career.interviewPractice(user.id); }
  @ApiBearerAuth() @Post("me/interview-practice") savePractice(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) { return this.career.saveInterviewPractice(user.id, body); }
  @ApiBearerAuth() @Get("me/activity/weekly") weekly(@CurrentUser() user: AuthUser) { return this.career.weeklyActivity(user.id); }

  @ApiBearerAuth() @Get("me/agent/messages") agentHistory(@CurrentUser() user: AuthUser) { return this.ai.history(user.id); }
  @ApiBearerAuth() @Post("me/agent/messages") agentSend(@CurrentUser() user: AuthUser, @Body() body: { text: string }) {
    return this.membership.current(user.id).then((sub) => this.ai.send(user.id, body.text ?? "", sub.planId as PlanId));
  }
  @ApiBearerAuth() @Delete("me/agent/messages") agentClear(@CurrentUser() user: AuthUser) { return this.ai.clear(user.id); }
  @ApiBearerAuth() @Get("me/agent/usage") usage(@CurrentUser() user: AuthUser) {
    return this.membership.current(user.id).then((sub) => this.ai.usage(user.id, sub.planId as PlanId));
  }
  @ApiBearerAuth() @Post("me/agent/reward") reward(@CurrentUser() user: AuthUser) {
    return this.membership.current(user.id).then((sub) => this.ai.claimReward(user.id, sub.planId as PlanId));
  }
  @ApiBearerAuth() @Post("me/agent/report") report(@CurrentUser() user: AuthUser, @Body() body: { messageId?: string; reason?: string; text?: string }) {
    return this.ai.report(user.id, body.messageId ?? "", body.reason ?? "", body.text ?? "");
  }
}
