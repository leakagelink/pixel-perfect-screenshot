# Mock data

All sample records live in `src/services/mock` and are fictional. People, companies, balances and statistics are demo data and are labelled as such in the UI.

| File | Contents |
| --- | --- |
| `db.ts` | The in-memory database: companies (12), jobs (36), applications, interviews, gigs (31, one per category), worker tasks, publisher tasks, submissions, opportunities, community posts, candidates (18), wallet, transactions, payouts, subscription, invoices, assessments, career diagnosis, salary benchmarks, CV distribution, rejections, safety reports, scam alerts, interview questions, notifications, Career Passport, agent chat |
| `admin-data.ts` | Admin metrics, growth series and 20 admin tables (`AdminDataset`) |
| `helpers.ts` | `pick` (deterministic selection), `addDays`, `respond` (simulated latency), `nextId` |
| `index.ts` | `mockServices`: implements every contract and mutates `db` for interactive actions |

Rules:

- Data is generated deterministically (no random numbers) and all dates are relative to `DEMO_TODAY` in `src/constants/brand.ts`, so every load shows the same data.
- Changes made in the UI last until the page is reloaded.
- Data shapes are the TypeScript interfaces in `src/types` (`work.ts`, `people.ts`, `money.ts`, `career.ts`, `admin.ts`, `common.ts`). The API should return the same shapes, or the HTTP service should map to them.
- Reference lists (cities, job categories, gig categories, pipeline statuses, notification categories) are in `src/constants/catalog.ts`; plans in `src/constants/plans.ts`; marketing copy in `src/constants/content.ts`.
