import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { membershipWindow, verifyRazorpaySignature, verifyWebhookSignature } from "../payments/payment.rules";
import { consumePlayProductPurchase, verifyPlayProductPurchase } from "../payments/play-billing";

const PLAY_PRODUCTS: Record<string, string> = {
  plus: "career_plus",
  pro: "career_pro",
  premium: "career_premium",
};

@Injectable()
export class MembershipService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  async plans() {
    const plans = await this.prisma.plan.findMany({ where: { active: true } });
    return plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      price: plan.priceInr,
      days: plan.days,
      tagline: plan.tagline,
      includes: plan.includes,
      features: plan.features,
      adFree: plan.adFree,
      highlighted: plan.highlighted,
    }));
  }

  async current(userId: string) {
    const membership = await this.prisma.membership.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { expiresOn: "desc" },
    });
    if (!membership || (membership.expiresOn && membership.expiresOn < new Date())) {
      if (membership) await this.prisma.membership.update({ where: { id: membership.id }, data: { status: "EXPIRED" } });
      return { planId: "free", startedOn: null, expiresOn: null, autoRenew: false };
    }
    return { planId: membership.planId, startedOn: isoDate(membership.startedOn), expiresOn: isoDate(membership.expiresOn), autoRenew: membership.autoRenew };
  }

  async invoices(userId: string) {
    const items = await this.prisma.invoice.findMany({ where: { userId }, orderBy: { issuedAt: "desc" } });
    return items.map((item) => ({
      id: item.id,
      plan: item.planName,
      amount: item.amountInr,
      date: isoDate(item.issuedAt),
      status: item.status === "PAID" ? "Paid" : item.status === "REFUNDED" ? "Refunded" : "Failed",
      method: item.method,
    }));
  }

  async confirmPlayPurchase(
    userId: string,
    input: { planId: string; productId: string; purchaseToken: string; orderId?: string },
  ) {
    const expectedProduct = PLAY_PRODUCTS[input.planId];
    if (!expectedProduct || expectedProduct !== input.productId) {
      throw new BadRequestException("This Google Play product does not match the selected plan");
    }
    if (!input.purchaseToken?.trim()) throw new BadRequestException("Missing Google Play purchase token");

    const existing = await this.prisma.paymentOrder.findUnique({
      where: { razorpayOrderId: input.purchaseToken },
    });
    if (existing?.status === "PAID") {
      if (existing.userId !== userId) throw new BadRequestException("This purchase belongs to another account");
      return this.current(userId);
    }

    let verified;
    try {
      verified = await verifyPlayProductPurchase({
        serviceAccountJson: this.config.get<string>("GOOGLE_PLAY_SERVICE_ACCOUNT_JSON"),
        packageName: this.config.get<string>("GOOGLE_PLAY_PACKAGE_NAME") || "online.nearkaam.app",
        productId: input.productId,
        purchaseToken: input.purchaseToken,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Google Play verification failed";
      throw new ServiceUnavailableException(message);
    }
    if (verified.purchaseState !== 0) throw new BadRequestException("Google Play has not completed this purchase");

    const plan = await this.prisma.plan.findUnique({ where: { id: input.planId } });
    if (!plan || plan.priceInr <= 0) throw new BadRequestException("Choose a paid plan");

    const order =
      existing ??
      (await this.prisma.paymentOrder.create({
        data: {
          userId,
          planId: plan.id,
          amountPaise: plan.priceInr * 100,
          razorpayOrderId: input.purchaseToken,
          status: "PENDING",
          idempotencyKey: `play:${input.purchaseToken}`,
        },
      }));
    if (order.userId !== userId) throw new BadRequestException("This purchase belongs to another account");
    const subscription = await this.activatePaidOrder(
      userId,
      input.purchaseToken,
      verified.orderId || input.orderId || input.purchaseToken,
      "Google Play",
    );
    try {
      await consumePlayProductPurchase({
        serviceAccountJson: this.config.get<string>("GOOGLE_PLAY_SERVICE_ACCOUNT_JSON"),
        packageName: this.config.get<string>("GOOGLE_PLAY_PACKAGE_NAME") || "online.nearkaam.app",
        productId: input.productId,
        purchaseToken: input.purchaseToken,
      });
    } catch {
      // Membership is already active. The Android app also consumes the purchase.
    }
    return subscription;
  }

  async checkout(userId: string, planId: string) {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || plan.priceInr <= 0) throw new BadRequestException("Choose a paid plan");
    throw new ServiceUnavailableException(
      "Paid memberships are purchased in the NearKaam Android app with Google Play Billing.",
    );
  }

  async confirmPayment(userId: string, input: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
    const secret = this.config.get<string>("RAZORPAY_KEY_SECRET");
    if (!secret) throw new ServiceUnavailableException("Razorpay is not configured");
    if (!verifyRazorpaySignature(input.razorpay_order_id, input.razorpay_payment_id, input.razorpay_signature, secret)) {
      throw new BadRequestException("Payment signature is invalid");
    }
    return this.activatePaidOrder(userId, input.razorpay_order_id, input.razorpay_payment_id);
  }

  async handleWebhook(rawBody: string, signature: string, payload: { id?: string; event?: string; payload?: { payment?: { entity?: { order_id?: string; id?: string } } } }) {
    const secret = this.config.get<string>("RAZORPAY_WEBHOOK_SECRET");
    if (!secret) throw new ServiceUnavailableException("Razorpay webhook secret is not configured");
    if (!verifyWebhookSignature(rawBody, signature, secret)) throw new BadRequestException("Webhook signature is invalid");
    const eventId = payload.id ?? `${payload.event}:${payload.payload?.payment?.entity?.id}`;
    const existing = await this.prisma.paymentWebhook.findUnique({ where: { eventId } });
    if (existing?.processedAt) return { ok: true, duplicate: true };
    await this.prisma.paymentWebhook.upsert({
      where: { eventId },
      update: {},
      create: { eventId, eventType: payload.event ?? "unknown", payload: payload as object },
    });
    if (payload.event === "payment.captured" && payload.payload?.payment?.entity?.order_id) {
      const order = await this.prisma.paymentOrder.findUnique({ where: { razorpayOrderId: payload.payload.payment.entity.order_id } });
      if (order) await this.activatePaidOrder(order.userId, payload.payload.payment.entity.order_id, payload.payload.payment.entity.id ?? "");
    }
    await this.prisma.paymentWebhook.update({ where: { eventId }, data: { processedAt: new Date() } });
    return { ok: true };
  }

  async cancel(userId: string) {
    await this.prisma.membership.updateMany({ where: { userId, status: "ACTIVE" }, data: { status: "CANCELLED", autoRenew: false } });
    return this.current(userId);
  }

  private async activatePaidOrder(
    userId: string,
    razorpayOrderId: string,
    paymentId: string,
    method = "Razorpay",
  ) {
    const order = await this.prisma.paymentOrder.findUnique({ where: { razorpayOrderId } });
    if (!order || order.userId !== userId) throw new BadRequestException("Payment order not found");
    if (order.status === "PAID") return this.current(userId);
    const plan = await this.prisma.plan.findUniqueOrThrow({ where: { id: order.planId } });
    const window = membershipWindow(plan.days);
    await this.prisma.$transaction(async (tx) => {
      await tx.paymentOrder.update({ where: { id: order.id }, data: { status: "PAID" } });
      await tx.membership.updateMany({ where: { userId, status: "ACTIVE" }, data: { status: "EXPIRED" } });
      await tx.membership.create({ data: { userId, planId: plan.id, status: "ACTIVE", startedOn: window.startedOn, expiresOn: window.expiresOn } });
      await tx.invoice.create({ data: { userId, orderId: order.id, planName: plan.name, amountInr: plan.priceInr, method, status: "PAID" } });
    });
    await this.audit.record(userId, "membership.activate", order.id, { paymentId, planId: plan.id });
    await this.notifications.notify(userId, "Membership", "Membership activated", `${plan.name} is now active.`);
    return this.current(userId);
  }
}
