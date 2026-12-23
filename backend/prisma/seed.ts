import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

const PLANS = [
  { id: "free", name: "Free", priceInr: 0, days: 0, tagline: "Start your search", includes: null, features: ["Basic job search", "Basic profile", "Basic resume", "Limited job applications", "Basic matching", "Community access", "Limited gig access", "Ad-supported experience"], adFree: false, highlighted: false },
  { id: "plus", name: "Career Plus", priceInr: 299, days: 30, tagline: "Get noticed faster", includes: null, features: ["AI resume optimization", "Advanced job matching", "Priority profile visibility", "Job alerts", "Recruiter outreach", "CV distribution"], adFree: true, highlighted: false },
  { id: "pro", name: "Career Pro", priceInr: 599, days: 60, tagline: "Guided job search", includes: "Everything in Career Plus", features: ["Human CV review", "Advanced AI assistance", "Interview preparation", "Skill gap analysis", "Application assistance", "Progress reports"], adFree: true, highlighted: true },
  { id: "premium", name: "Career Premium", priceInr: 999, days: 90, tagline: "Dedicated career support", includes: "Everything in Career Pro", features: ["Dedicated career support", "Targeted employer outreach", "Interview scheduling assistance", "Weekly application reports", "Human-assisted career support"], adFree: true, highlighted: false },
];

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_SEED !== "true") {
    throw new Error("Refusing to seed a production database without ALLOW_PRODUCTION_SEED=true");
  }

  for (const plan of PLANS) {
    await prisma.plan.upsert({ where: { id: plan.id }, update: plan, create: plan });
  }

  const assessments = [
    { name: "Aptitude basics", category: "Aptitude", minutes: 20, questions: [{ q: "2 + 2", answer: 0, options: ["4", "5"] }, { q: "5 x 3", answer: 1, options: ["8", "15"] }] },
    { name: "Workplace English", category: "Communication", minutes: 15, questions: [{ q: "Choose the correct greeting", answer: 0, options: ["Good morning", "Good night"] }] },
    { name: "Spreadsheet fundamentals", category: "Technical", minutes: 25, questions: [{ q: "Excel files commonly use", answer: 0, options: [".xlsx", ".mp3"] }] },
  ];
  for (const assessment of assessments) {
    const existing = await prisma.assessment.findFirst({ where: { name: assessment.name } });
    if (!existing) await prisma.assessment.create({ data: assessment });
  }

  const questions = [
    { track: "HR", question: "Tell me about yourself.", tip: "Keep it under two minutes: education, one strength, and why this role." },
    { track: "Technical", question: "How do you check your work for errors?", tip: "Describe a simple checklist you actually use." },
    { track: "Role-specific", question: "How would you handle a customer who is waiting?", tip: "Show calm communication and a clear next step." },
  ];
  for (const question of questions) {
    const existing = await prisma.interviewQuestion.findFirst({ where: { question: question.question } });
    if (!existing) await prisma.interviewQuestion.create({ data: question });
  }

  const alerts = [
    { title: "Never pay to get a job", body: "KaamSetu and genuine employers do not ask candidates for registration or placement fees.", tone: "danger" },
    { title: "Verify recruiter identity", body: "Check company details and official channels before sharing documents.", tone: "warning" },
  ];
  for (const alert of alerts) {
    const existing = await prisma.scamAlert.findFirst({ where: { title: alert.title } });
    if (!existing) await prisma.scamAlert.create({ data: alert });
  }

  const benchmarks = [
    { role: "Accountant", city: "Indore", industry: "Finance", experience: "0-2 yrs", low: 180000, median: 280000, high: 420000 },
    { role: "Customer Support", city: "Pune", industry: "IT Services", experience: "0-2 yrs", low: 200000, median: 300000, high: 450000 },
  ];
  for (const row of benchmarks) {
    const existing = await prisma.salaryBenchmark.findFirst({ where: { role: row.role, city: row.city } });
    if (!existing) await prisma.salaryBenchmark.create({ data: row });
  }

  await prisma.legalDocument.upsert({
    where: { slug: "privacy" },
    update: {},
    create: { slug: "privacy", title: "Privacy Policy", body: "Draft privacy policy. Review with counsel before commercial launch." },
  });

  const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const adminPhone = process.env.BOOTSTRAP_ADMIN_PHONE;
  if (adminEmail && adminPassword) {
    await prisma.user.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: adminPhone ? { phone: adminPhone } : {},
      create: {
        email: adminEmail.toLowerCase(),
        phone: adminPhone || null,
        name: "Platform Super Admin",
        passwordHash: await bcrypt.hash(adminPassword, 12),
        primaryRole: "SUPER_ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        phoneVerifiedAt: adminPhone ? new Date() : null,
        roles: { create: [{ role: "SUPER_ADMIN" }, { role: "ADMIN" }] },
        wallet: { create: {} },
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
