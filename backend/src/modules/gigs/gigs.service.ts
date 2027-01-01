import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { futureDeadline, int, optionalText, text } from "../../common/validate";
import { isoDate } from "../../common/dates";
import { assertPrivateContent, isAllowedGig } from "../../common/listing-policy";
import { NotificationsService } from "../notifications/notifications.service";
import { WalletService } from "../wallet/wallet.service";

const GROUPS: Record<string, { group: string; kind: string; remote: boolean }> = {
  Surveys: { group: "Microtasks", kind: "Microtask", remote: true },
  "Data entry": { group: "Microtasks", kind: "Microtask", remote: true },
  "Image tagging": { group: "Microtasks", kind: "Microtask", remote: true },
  Transcription: { group: "Microtasks", kind: "Microtask", remote: true },
  Translation: { group: "Microtasks", kind: "Microtask", remote: true },
  "Product categorization": { group: "Microtasks", kind: "Microtask", remote: true },
  "Data annotation": { group: "Microtasks", kind: "Microtask", remote: true },
  Research: { group: "Microtasks", kind: "Microtask", remote: true },
  "Content classification": { group: "Microtasks", kind: "Microtask", remote: true },
  "Event assistance": { group: "Local Gigs", kind: "Local gig", remote: false },
  "Shop assistance": { group: "Local Gigs", kind: "Local gig", remote: false },
  "Restaurant assistance": { group: "Local Gigs", kind: "Local gig", remote: false },
  Delivery: { group: "Local Gigs", kind: "Local gig", remote: false },
  "Field survey": { group: "Local Gigs", kind: "Local gig", remote: false },
  Photography: { group: "Local Gigs", kind: "Local gig", remote: false },
  "Promotional work": { group: "Local Gigs", kind: "Local gig", remote: false },
  "Temporary staffing": { group: "Local Gigs", kind: "Temporary work", remote: false },
  "Graphic design": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Video editing": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Content writing": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  SEO: { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Social media": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Web development": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Website testing": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Digital marketing": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Virtual assistance": { group: "Digital Gigs", kind: "Freelance project", remote: true },
  "Weekend jobs": { group: "Student Opportunities", kind: "Weekend job", remote: false },
  "Paid internships": { group: "Student Opportunities", kind: "Paid internship", remote: false },
  Tutoring: { group: "Student Opportunities", kind: "Part-time job", remote: false },
  "Research projects": { group: "Student Opportunities", kind: "Freelance project", remote: true },
  "College ambassador programs": { group: "Student Opportunities", kind: "Part-time job", remote: false },
};

const WORKER_STATUS: Record<string, string> = {
  ACTIVE: "Active",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Submitted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  DISPUTED: "Disputed",
  COMPLETED: "Approved",
  CANCELLED: "Rejected",
};

@Injectable()
export class GigsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly wallet: WalletService,
  ) {}

  async list() {
    const gigs = await this.prisma.gig.findMany({
      where: { status: "PUBLISHED", deadline: { gte: new Date() } },
      include: { publisher: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
    });
    return gigs.filter(isAllowedGig).map((gig) => this.toGig(gig));
  }

  async get(id: string) {
    const gig = await this.prisma.gig.findUnique({ where: { id }, include: { publisher: { include: { user: true } } } });
    return gig && gig.status === "PUBLISHED" && isAllowedGig(gig) ? this.toGig(gig) : null;
  }

  async accept(userId: string, gigId: string) {
    const gig = await this.prisma.gig.findUnique({ where: { id: gigId }, include: { publisher: { include: { user: true } } } });
    if (!gig || gig.status !== "PUBLISHED" || !isAllowedGig(gig)) throw new NotFoundException("Gig is not available");
    if (gig.deadline < new Date()) throw new BadRequestException("This gig has closed");
    if (gig.publisher.userId === userId) throw new BadRequestException("You cannot accept your own gig");
    const assigned = await this.prisma.taskAssignment.count({ where: { gigId, status: { notIn: ["CANCELLED", "REJECTED"] } } });
    if (assigned >= gig.slots) throw new BadRequestException("No slots remaining");
    const existing = await this.prisma.taskAssignment.findUnique({ where: { gigId_workerId: { gigId, workerId: userId } } });
    const assignment = existing ?? await this.prisma.taskAssignment.create({ data: { gigId, workerId: userId } });
    return this.toWorkerTask(assignment, gig);
  }

  async myTasks(userId: string) {
    const tasks = await this.prisma.taskAssignment.findMany({
      where: { workerId: userId },
      include: { gig: { include: { publisher: { include: { user: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    return tasks.map((task) => this.toWorkerTask(task, task.gig));
  }

  async myTask(userId: string, id: string) {
    const task = await this.prisma.taskAssignment.findFirst({
      where: { id, workerId: userId },
      include: { gig: { include: { publisher: { include: { user: true } } } } },
    });
    return task ? this.toWorkerTask(task, task.gig) : null;
  }

  async submit(userId: string, taskId: string, note: string, files: string[]) {
    const task = await this.prisma.taskAssignment.findFirst({
      where: { id: taskId, workerId: userId },
      include: { gig: { include: { publisher: { include: { user: true } } } }, submissions: true },
    });
    if (!task) throw new NotFoundException("Task not found");
    if (task.status !== "ACTIVE" && task.status !== "REJECTED") throw new BadRequestException("This task cannot be submitted now");
    const cleanedNote = text(note, "Submission note", { min: 10, max: 2000 });
    const cleanedFiles = files.map((file) => optionalText(file, "Proof link", 500)).filter(Boolean).slice(0, 8);
    note = cleanedNote;
    files = cleanedFiles;
    const duplicate = task.submissions.find((item) => item.note === note && item.files.join() === files.join());
    if (duplicate) throw new BadRequestException("Duplicate submission detected");
    await this.prisma.taskSubmission.create({ data: { assignmentId: task.id, note, files } });
    const updated = await this.prisma.taskAssignment.update({
      where: { id: task.id },
      data: { status: "SUBMITTED" },
      include: { gig: { include: { publisher: { include: { user: true } } } } },
    });
    await this.notifications.notify(task.gig.publisher.userId, "Task Approvals", "New submission", `${task.gig.title} has a new submission to review.`);
    return this.toWorkerTask(updated, updated.gig);
  }

  async publisherTasks(userId: string) {
    const publisher = await this.prisma.publisherProfile.findUnique({ where: { userId } });
    if (!publisher) return [];
    const tasks = await this.prisma.gig.findMany({ where: { publisherId: publisher.id }, include: { assignments: true }, orderBy: { createdAt: "desc" } });
    return tasks.map((task) => ({
      id: task.id,
      title: task.title,
      category: task.category,
      budget: task.budget,
      spent: task.spent,
      workersNeeded: task.slots,
      workersAssigned: task.assignments.length,
      deadline: isoDate(task.deadline),
      status: task.status === "PUBLISHED" ? "Active" : task.status === "DRAFT" ? "Draft" : task.status === "COMPLETED" ? "Completed" : task.status === "FLAGGED" || task.status === "CANCELLED" ? "Rejected" : "In review",
    }));
  }

  async createTask(userId: string, draft: { title: string; category: string; description: string; budget: number; workersNeeded: number; deadline: string; requirements: string; city?: string }) {
    const title = text(draft.title, "Title", { min: 4, max: 100 });
    const category = text(draft.category, "Category", { min: 2, max: 60 });
    const description = text(draft.description, "Description", { min: 20, max: 2000 });
    const requirements = optionalText(draft.requirements, "Requirements", 1000);
    const budget = int(draft.budget, "Budget", 50, 1_000_000);
    const workersNeeded = int(draft.workersNeeded, "Workers needed", 1, 200);
    const deadline = futureDeadline(draft.deadline);
    const city = optionalText(draft.city, "City", 60) || "Remote";
    assertPrivateContent([title, category], [description, requirements]);
    const mapped = GROUPS[category] ?? { group: "Microtasks", kind: "Microtask", remote: city === "Remote" };
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const publisher = await this.prisma.publisherProfile.upsert({
      where: { userId },
      update: {},
      create: { userId, displayName: user.name },
    });
    const gig = await this.prisma.gig.create({
      data: {
        publisherId: publisher.id,
        title,
        group: mapped.group,
        category,
        kind: mapped.kind,
        pay: Math.max(1, Math.floor(budget / workersNeeded)),
        payUnit: mapped.group === "Microtasks" ? "per task" : "fixed",
        duration: "Flexible",
        city,
        remote: mapped.remote || city === "Remote",
        deadline,
        requirements: requirements ? [requirements] : [],
        description,
        instructions: requirements ? [requirements] : [],
        slots: workersNeeded,
        budget,
        status: "PENDING_APPROVAL",
      },
    });
    return {
      id: gig.id,
      title: gig.title,
      category: gig.category,
      budget: gig.budget,
      spent: gig.spent,
      workersNeeded: gig.slots,
      workersAssigned: 0,
      deadline: isoDate(gig.deadline),
      status: "Draft",
    };
  }

  async submissions(userId: string) {
    const publisher = await this.prisma.publisherProfile.findUnique({ where: { userId } });
    if (!publisher) return [];
    const items = await this.prisma.taskSubmission.findMany({
      where: { assignment: { gig: { publisherId: publisher.id } } },
      include: { assignment: { include: { gig: true, submissions: true } } },
      orderBy: { createdAt: "desc" },
    });
    const result = [];
    for (const item of items) {
      const worker = await this.prisma.user.findUnique({ where: { id: item.assignment.workerId }, include: { candidateProfile: true } });
      const completed = await this.prisma.taskAssignment.count({ where: { workerId: item.assignment.workerId, status: "APPROVED" } });
      result.push({
        id: item.id,
        taskTitle: item.assignment.gig.title,
        worker: worker?.name ?? "Worker",
        workerCity: worker?.candidateProfile?.city ?? "",
        completedTasks: completed,
        submittedOn: isoDate(item.createdAt),
        files: item.files,
        note: item.note,
        pay: item.assignment.gig.pay,
        status: item.status,
        feedback: item.feedback,
      });
    }
    return result;
  }

  async review(userId: string, submissionId: string, decision: "Approved" | "Rejected" | "Disputed", feedback: string) {
    const publisher = await this.prisma.publisherProfile.findUnique({ where: { userId } });
    const submission = await this.prisma.taskSubmission.findUnique({
      where: { id: submissionId },
      include: { assignment: { include: { gig: true } } },
    });
    if (!publisher || !submission || submission.assignment.gig.publisherId !== publisher.id) throw new NotFoundException("Submission not found");
    if (submission.status !== "Pending") throw new BadRequestException("This submission has already been reviewed");
    if ((decision === "Rejected" || decision === "Disputed") && !feedback.trim()) throw new BadRequestException("Feedback is required");
    const assignmentStatus = decision === "Approved" ? "APPROVED" : decision === "Disputed" ? "DISPUTED" : "REJECTED";
    await this.prisma.$transaction(async (tx) => {
      await tx.taskSubmission.update({ where: { id: submissionId }, data: { status: decision, feedback: feedback || null } });
      await tx.taskAssignment.update({ where: { id: submission.assignmentId }, data: { status: assignmentStatus, feedback: feedback || null } });
      if (decision === "Approved") {
        await tx.gig.update({ where: { id: submission.assignment.gigId }, data: { spent: { increment: submission.assignment.gig.pay } } });
      }
    });
    if (decision === "Approved") {
      await this.wallet.creditApprovedEarning(submission.assignment.workerId, submission.assignment.gig.pay, submission.assignment.id, submission.assignment.gig.title);
    }
    await this.notifications.notify(submission.assignment.workerId, "Task Approvals", `Task ${decision.toLowerCase()}`, `${submission.assignment.gig.title} was ${decision.toLowerCase()}.`);
    const list = await this.submissions(userId);
    return list.find((item) => item.id === submissionId);
  }

  async dispute(userId: string, taskId: string, reasonValue: unknown) {
    const reason = text(reasonValue, "Reason", { min: 10, max: 1000 });
    const task = await this.prisma.taskAssignment.findFirst({
      where: { id: taskId, workerId: userId },
      include: { gig: { include: { publisher: { include: { user: true } } } } },
    });
    if (!task) throw new NotFoundException("Task not found");
    if (!["SUBMITTED", "REJECTED", "UNDER_REVIEW"].includes(task.status)) throw new BadRequestException("You can dispute a task after you submit work");
    await this.prisma.dispute.create({ data: { assignmentId: task.id, openedById: userId, reason, status: "Open" } });
    const updated = await this.prisma.taskAssignment.update({
      where: { id: task.id },
      data: { status: "DISPUTED", feedback: reason },
      include: { gig: { include: { publisher: { include: { user: true } } } } },
    });
    await this.notifications.notify(task.gig.publisher.userId, "Task Approvals", "Task disputed", `${task.gig.title} was disputed by the worker.`);
    return this.toWorkerTask(updated, updated.gig);
  }

  private toGig(gig: { id: string; title: string; group: string; category: string; kind: string; pay: number; payUnit: string; duration: string; city: string; remote: boolean; difficulty: string; deadline: Date; requirements: string[]; description: string; instructions: string[]; slots: number; popular: boolean; publisher: { displayName: string; verificationStatus: string } }) {
    return {
      id: gig.id,
      title: gig.title,
      group: gig.group,
      category: gig.category,
      kind: gig.kind,
      publisher: gig.publisher.displayName,
      verified: gig.publisher.verificationStatus === "VERIFIED",
      pay: gig.pay,
      payUnit: gig.payUnit,
      duration: gig.duration,
      city: gig.city,
      remote: gig.remote,
      difficulty: gig.difficulty,
      deadline: isoDate(gig.deadline),
      requirements: gig.requirements,
      description: gig.description,
      instructions: gig.instructions,
      slots: gig.slots,
      popular: gig.popular,
    };
  }

  private toWorkerTask(task: { id: string; gigId: string; status: string; feedback: string | null }, gig: { title: string; pay: number; deadline: Date; publisher: { displayName: string } }) {
    return {
      id: task.id,
      gigId: task.gigId,
      title: gig.title,
      publisher: gig.publisher.displayName,
      pay: gig.pay,
      deadline: isoDate(gig.deadline),
      status: WORKER_STATUS[task.status] ?? "Active",
      feedback: task.feedback,
    };
  }
}
