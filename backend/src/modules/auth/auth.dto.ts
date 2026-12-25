import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class SignUpDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsEmail() email!: string;
  @Matches(/^[6-9]\d{9}$/) phone!: string;
  @IsString() @MinLength(8) @MaxLength(72) password!: string;
  @IsOptional() @IsIn(["candidate", "employer", "consultancy", "publisher"]) role?: string;
}

export class SignInDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(1) password!: string;
}

export class SendOtpDto {
  @Matches(/^(?:[6-9]\d{9}|919111122222)$/) phone!: string;
  @IsIn(["login", "signup"]) intent!: "login" | "signup";
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) name?: string;
}

export class VerifyMobileOtpDto {
  @Matches(/^(?:[6-9]\d{9}|919111122222)$/) phone!: string;
  @IsString() @Matches(/^\d{0,6}$/) code!: string;
  @IsIn(["login", "signup"]) intent!: "login" | "signup";
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) name?: string;
}

export class ForgotPasswordDto {
  @IsEmail() email!: string;
}

export class ResetPasswordDto {
  @IsString() @MinLength(8) @MaxLength(72) password!: string;
  @IsOptional() @IsString() token?: string;
}

export class VerifyOtpDto {
  @IsString() @Matches(/^\d{6}$/) code!: string;
  @IsOptional() @IsEmail() email?: string;
}

export class RefreshDto {
  @IsString() refreshToken!: string;
}

export class GoogleDto {
  @IsString() idToken!: string;
}

export class RoleDto {
  @IsIn(["candidate", "employer", "consultancy", "publisher"]) role!: string;
}

export class ComnexaSettingsDto {
  @IsOptional() @IsString() @MaxLength(200) apiKey?: string;
  @IsOptional() @IsIn(["sms", "whatsapp", "voice"]) channel?: "sms" | "whatsapp" | "voice";
  @IsOptional() @IsBoolean() enabled?: boolean;
  @IsOptional() @IsString() @MaxLength(200) baseUrl?: string;
}
