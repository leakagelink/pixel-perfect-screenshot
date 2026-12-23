import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Razorpay from "razorpay";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { membershipWindow, verifyRazorpaySignature, verifyWebhookSignature } from "../payments/payment.rules";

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

  async checkout(userId: string, planId: string) {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || plan.priceInr <= 0) throw new BadRequestException("Choose a paid plan");
    const keyId = this.config.get<string>("RAZORPAY_KEY_ID");
    const keySecret = this.config.get<string>("RAZORPAY_KEY_SECRET");
    if (!keyId || !keySecret) throw new ServiceUnavailableException("Razorpay is not configured");
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await this.prisma.paymentOrder.create({
      data: {
        userId,
        planId,
        amountPaise: plan.priceInr * 100,
        idempotencyKey: `checkout:${userId}:${planId}:${Date.now()}`,
      },
    });
    const created = await razorpay.orders.create({ amount: plan.priceInr * 100, currency: "INR", receipt: order.id });
    await this.prisma.paymentOrder.update({ where: { id: order.id }, data: { razorpayOrderId: created.id, status: "PENDING" } });
    return { orderId: created.id, amount: plan.priceInr * 100, currency: "INR", keyId, planId, localOrderId: order.id };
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

  private async activatePaidOrder(userId: string, razorpayOrderId: string, paymentId: string) {
    const order = await this.prisma.paymentOrder.findUnique({ where: { razorpayOrderId } });
    if (!order || order.userId !== userId) throw new BadRequestException("Payment order not found");
    if (order.status === "PAID") return this.current(userId);
    const plan = await this.prisma.plan.findUniqueOrThrow({ where: { id: order.planId } });
    const window = membershipWindow(plan.days);
    await this.prisma.$transaction(async (tx) => {
      await tx.paymentOrder.update({ where: { id: order.id }, data: { status: "PAID" } });
      await tx.membership.updateMany({ where: { userId, status: "ACTIVE" }, data: { status: "EXPIRED" } });
      await tx.membership.create({ data: { userId, planId: plan.id, status: "ACTIVE", startedOn: window.startedOn, expiresOn: window.expiresOn } });
      await tx.invoice.create({ data: { userId, orderId: order.id, planName: plan.name, amountInr: plan.priceInr, method: "Razorpay", status: "PAID" } });
    });
    await this.audit.record(userId, "membership.activate", order.id, { paymentId, planId: plan.id });
    await this.notifications.notify(userId, "Membership", "Membership activated", `${plan.name} is now active.`);
    return this.current(userId);
  }
}
