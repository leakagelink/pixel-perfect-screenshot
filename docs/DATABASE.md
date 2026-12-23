# Database

PostgreSQL schema lives in `backend/prisma/schema.prisma`. Apply it with Prisma migrations.

## Main entities

Users, role assignments, permissions, candidate/employer/consultancy/publisher profiles, education, experience, skills, resumes, companies, jobs, applications and history, saved jobs, interviews, opportunities, community, gigs, assignments, submissions, disputes, wallets, ledger transactions, payouts, plans, memberships, payment orders, webhooks, invoices, CV distribution, notifications, consents, ads, audit logs, support tickets, legal documents, stored files, OTP challenges and platform settings.

## Rules

- Money is stored in paise on the ledger.
- Ledger rows are append-only; reversals use status `REVERSED`.
- Unique keys prevent duplicate applications, saved jobs, task credits and payment webhook events.
- Seed data is configuration (plans, assessments, safety alerts, salary references). It does not insert production users, jobs or earnings.
- A bootstrap super admin is created only when `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` are set.
