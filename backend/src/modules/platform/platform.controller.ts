import { Body, Controller, Get, Headers, Param, Post, Req } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Request } from "express";
import { CurrentUser, Public, type AuthUser } from "../../common/auth.decorators";
import { MembershipService } from "../membership/membership.service";
import { NotificationsService } from "../notifications/notifications.service";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { oneOf, text } from "../../common/validate";

const REPORT_TYPES = ["Fake job", "Suspicious employer", "Payment demand", "AI reply", "Other"] as const;
const DEFAULT_ALERTS = [
  { id: "fees", title: "Never pay to get a job", body: "NearKaam and genuine employers do not ask candidates for registration, training or placement fees.", tone: "danger" },
  { id: "identity", title: "Check who is contacting you", body: "Confirm the company and the recruiter before sharing identity or bank documents.", tone: "warning" },
  { id: "otp", title: "Keep your OTP private", body: "Nobody from NearKaam will ask for your OTP, UPI PIN or password.", tone: "warning" },
];

@ApiTags("platform")
@Controller()
export class PlatformController {
  constructor(
    private readonly membership: MembershipService,
    private readonly notifications: NotificationsService,
    private readonly prisma: PrismaService,
  ) {}

  @Public() @Get("plans") plans() { return this.membership.plans(); }
  @ApiBearerAuth() @Get("me/subscription") subscription(@CurrentUser() user: AuthUser) { return this.membership.current(user.id); }
  @ApiBearerAuth() @Get("me/invoices") invoices(@CurrentUser() user: AuthUser) { return this.membership.invoices(user.id); }
  @ApiBearerAuth() @Post("subscriptions/checkout") checkout(@CurrentUser() user: AuthUser, @Body() body: { planId: string }) { return this.membership.checkout(user.id, body.planId); }
  @ApiBearerAuth() @Post("subscriptions/play/confirm") confirmPlay(
    @CurrentUser() user: AuthUser,
    @Body() body: { planId: string; productId: string; purchaseToken: string; orderId?: string },
  ) {
    return this.membership.confirmPlayPurchase(user.id, body);
  }
  @ApiBearerAuth() @Post("subscriptions/confirm") confirm(@CurrentUser() user: AuthUser, @Body() body: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
    return this.membership.confirmPayment(user.id, body);
  }
  @ApiBearerAuth() @Post("subscriptions/cancel") cancel(@CurrentUser() user: AuthUser) { return this.membership.cancel(user.id); }
  @Public() @Post("payments/razorpay/webhook") webhook(@Req() req: Request, @Headers("x-razorpay-signature") signature: string, @Body() body: Record<string, unknown>) {
    const raw = JSON.stringify(body);
    return this.membership.handleWebhook(raw, signature ?? "", body as never);
  }

  @ApiBearerAuth() @Get("me/notifications") notificationList(@CurrentUser() user: AuthUser) { return this.notifications.list(user.id); }
  @ApiBearerAuth() @Post("me/notifications/:id/read") read(@CurrentUser() user: AuthUser, @Param("id") id: string) { return this.notifications.markRead(user.id, id); }
  @ApiBearerAuth() @Post("me/notifications/read-all") readAll(@CurrentUser() user: AuthUser) { return this.notifications.markAllRead(user.id); }

  @ApiBearerAuth() @Get("me/safety-reports") async safetyReports(@CurrentUser() user: AuthUser) {
    const items = await this.prisma.safetyReport.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    return items.map((item) => ({ id: item.id, type: item.type, subject: item.subject, date: isoDate(item.createdAt), status: item.status === "UNDER_REVIEW" ? "Under review" : item.status === "ACTION_TAKEN" ? "Action taken" : item.status === "CLOSED" ? "Closed" : "Submitted" }));
  }
  @Public() @Get("safety-alerts") async alerts() {
    const items = await this.prisma.scamAlert.findMany();
    return items.length ? items.map((item) => ({ ...item, body: item.body.replace(/KaamSetu/g, "NearKaam") })) : DEFAULT_ALERTS;
  }
  @ApiBearerAuth() @Post("me/safety-reports") async submitSafety(@CurrentUser() user: AuthUser, @Body() body: { type: string; subject: string }) {
    const item = await this.prisma.safetyReport.create({
      data: { userId: user.id, type: oneOf(body.type, REPORT_TYPES, "Report type"), subject: text(body.subject, "Report details", { min: 5, max: 2000 }) },
    });
    return { id: item.id, type: item.type, subject: item.subject, date: isoDate(item.createdAt), status: "Submitted" };
  }
}
