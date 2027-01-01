import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async notify(userId: string, category: string, title: string, body: string): Promise<void> {
    // Payment and support updates always arrive; everything else follows the user's preference.
    if (category !== "Payments" && category !== "Support") {
      const prefs = await this.prisma.notificationPreference.findUnique({ where: { userId } });
      if (prefs && !prefs.inApp) return;
    }
    await this.prisma.notification.create({ data: { userId, category, title, body } });
  }

  async list(userId: string) {
    const items = await this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 });
    return items.map((item) => ({
      id: item.id,
      category: item.category,
      title: item.title,
      body: item.body,
      date: isoDate(item.createdAt),
      read: item.read,
    }));
  }

  async markRead(userId: string, id: string) {
    await this.prisma.notification.updateMany({ where: { id, userId }, data: { read: true } });
    return this.list(userId);
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({ where: { userId }, data: { read: true } });
    return this.list(userId);
  }
}
