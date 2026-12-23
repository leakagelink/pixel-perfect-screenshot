import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { paiseFromRupees } from "../../common/text";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { canCreditApprovedTask, walletBalances, withdrawalProblem } from "./ledger.rules";

@Injectable()
export class WalletService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  async ensureWallet(userId: string) {
    return this.prisma.wallet.upsert({ where: { userId }, update: {}, create: { userId } });
  }

  async summary(userId: string) {
    const wallet = await this.ensureWallet(userId);
    const lines = await this.prisma.ledgerTransaction.findMany({ where: { walletId: wallet.id } });
    return walletBalances(lines);
  }

  async transactions(userId: string) {
    const wallet = await this.ensureWallet(userId);
    const items = await this.prisma.ledgerTransaction.findMany({ where: { walletId: wallet.id }, orderBy: { createdAt: "desc" } });
    return items.map((item) => ({
      id: item.id,
      title: item.title,
      source: item.source,
      type: item.type === "CREDIT" ? "credit" : "debit",
      amount: item.amountPaise / 100,
      date: isoDate(item.createdAt),
      status: item.status === "COMPLETED" ? "Completed" : item.status === "PENDING" ? "Pending" : "Failed",
    }));
  }

  async payouts(userId: string) {
    const wallet = await this.ensureWallet(userId);
    const items = await this.prisma.payout.findMany({ where: { walletId: wallet.id }, orderBy: { requestedAt: "desc" } });
    return items.map((item) => ({
      id: item.id,
      amount: item.amountPaise / 100,
      requestedOn: isoDate(item.requestedAt),
      method: item.method,
      status: item.status === "REQUESTED" ? "Requested" : item.status === "PROCESSING" ? "Processing" : item.status === "PAID" ? "Paid" : "Rejected",
    }));
  }

  async earningsSeries(userId: string) {
    const wallet = await this.ensureWallet(userId);
    const items = await this.prisma.ledgerTransaction.findMany({
      where: { walletId: wallet.id, type: "CREDIT", status: "COMPLETED" },
      orderBy: { createdAt: "asc" },
    });
    const buckets = new Map<string, number>();
    for (const item of items) {
      const label = isoDate(item.createdAt);
      buckets.set(label, (buckets.get(label) ?? 0) + item.amountPaise / 100);
    }
    return [...buckets.entries()].map(([label, value]) => ({ label, value }));
  }

  async creditApprovedEarning(userId: string, amountInr: number, assignmentId: string, title: string) {
    const assignment = await this.prisma.taskAssignment.findUnique({ where: { id: assignmentId } });
    if (!assignment || !canCreditApprovedTask(assignment.status)) throw new BadRequestException("Earnings can be credited only after approval");
    const wallet = await this.ensureWallet(userId);
    const key = `task-credit:${assignmentId}`;
    await this.prisma.ledgerTransaction.upsert({
      where: { idempotencyKey: key },
      update: {},
      create: {
        walletId: wallet.id,
        type: "CREDIT",
        amountPaise: paiseFromRupees(amountInr),
        status: "COMPLETED",
        title,
        source: "Approved task",
        idempotencyKey: key,
      },
    });
    await this.notifications.notify(userId, "Payments", "Earnings credited", `${title} earnings are now available in your wallet.`);
  }

  async requestWithdrawal(userId: string, amount: number, method: string) {
    const summary = await this.summary(userId);
    const problem = withdrawalProblem(amount, summary.available);
    if (problem) throw new BadRequestException(problem);
    const wallet = await this.ensureWallet(userId);
    const key = `payout:${userId}:${Date.now()}:${amount}`;
    const payout = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payout.create({
        data: { walletId: wallet.id, amountPaise: paiseFromRupees(amount), method, idempotencyKey: key },
      });
      await tx.ledgerTransaction.create({
        data: {
          walletId: wallet.id,
          type: "DEBIT",
          amountPaise: paiseFromRupees(amount),
          status: "PENDING",
          title: "Withdrawal request",
          source: method,
          idempotencyKey: `payout-debit:${created.id}`,
        },
      });
      return created;
    });
    await this.audit.record(userId, "wallet.withdrawal", payout.id, { amount, method });
    await this.notifications.notify(userId, "Payments", "Withdrawal requested", `Your withdrawal of ₹${amount} is pending review.`);
    return {
      id: payout.id,
      amount,
      requestedOn: isoDate(payout.requestedAt),
      method,
      status: "Requested",
    };
  }
}
