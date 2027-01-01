import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, type AuthUser } from "../../common/auth.decorators";
import { OpportunitiesService } from "../opportunities/opportunities.service";
import { CommunityService } from "./community.service";

@ApiTags("community")
@Controller()
export class CommunityController {
  constructor(
    private readonly community: CommunityService,
    private readonly opportunities: OpportunitiesService,
  ) {}

  @Public() @Get("community/posts") posts(@CurrentUser() user?: AuthUser) { return this.community.list(user?.id); }
  @ApiBearerAuth() @Post("community/posts") createPost(@CurrentUser() user: AuthUser, @Body() body: { category: string; body: string }) { return this.community.create(user.id, body.category, body.body); }
  @ApiBearerAuth() @Post("community/posts/:id/like") like(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.toggleLike(user.id, id); }
  @ApiBearerAuth() @Post("community/posts/:id/follow") follow(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.toggleFollow(user.id, id); }
  @ApiBearerAuth() @Post("community/posts/:id/comments") comment(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { body: string }) { return this.community.addComment(user.id, id, body.body); }
  @ApiBearerAuth() @Post("community/posts/:id/report") reportPost(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.report(user.id, id); }
  @ApiBearerAuth() @Delete("community/posts/:id") deletePost(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.community.deletePost(user.id, id); }

  @Public() @Get("opportunities") opportunitiesList(@CurrentUser() user?: AuthUser) { return this.opportunities.list(user?.id); }
  @ApiBearerAuth() @Get("opportunities/:id/interests") interests(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.opportunities.interests(user.id, id); }
  @ApiBearerAuth() @Patch("opportunities/:id/interests/:interestId") setInterest(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Param("interestId") interestId: string,
    @Body() body: { status?: string },
  ) {
    return this.opportunities.setInterestStatus(user.id, id, interestId, body.status ?? "");
  }
  @Public() @Get("opportunities/:id") opportunity(@Param("id") id: string, @CurrentUser() user?: AuthUser) { return this.opportunities.get(id, user?.id); }
  @ApiBearerAuth() @Post("opportunities") share(@CurrentUser() user: AuthUser, @Body() body: { title: string; kind: string; company: string; city: string; description: string; pay: string }) {
    return this.opportunities.share(user.id, body);
  }
  @ApiBearerAuth() @Post("opportunities/:id/interest") interest(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.opportunities.expressInterest(user.id, id); }
}
