import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, type AuthUser } from "../../common/auth.decorators";
import { AuthService } from "./auth.service";
import { GoogleDto, RefreshDto, RoleDto, SendOtpDto, VerifyMobileOtpDto } from "./auth.dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public() @Post("otp/send") sendOtp(@Body() dto: SendOtpDto) { return this.auth.sendMobileOtp(dto); }
  @Public() @Post("otp/verify") verifyOtp(@Body() dto: VerifyMobileOtpDto) { return this.auth.verifyMobileOtp(dto); }
  @Public() @Post("refresh") refresh(@Body() dto: RefreshDto) { return this.auth.refresh(dto.refreshToken); }
  @Public() @Post("google") google(@Body() dto: GoogleDto) { return this.auth.signInWithGoogle(dto.idToken); }

  @ApiBearerAuth() @Post("logout") logout(@CurrentUser() user: AuthUser) { return this.auth.logout(user.id); }
  @ApiBearerAuth() @Get("me") me(@CurrentUser() user: AuthUser) { return this.auth.me(user.id); }
  @ApiBearerAuth() @Post("role") role(@CurrentUser() user: AuthUser, @Body() dto: RoleDto) { return this.auth.setRole(user.id, dto.role); }
  @ApiBearerAuth() @Post("resend-otp") resendOtp(@CurrentUser() user: AuthUser) { return this.auth.resendMobileOtp(user.id); }
}
