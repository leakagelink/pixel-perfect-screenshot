# KaamSetu architecture

KaamSetu keeps the existing Lovable frontend and adds a separate NestJS API.

```text
Browser (TanStack Start UI)
  -> src/hooks + src/services
    -> HTTP /api/v1  (when VITE_USE_MOCKS=false)
      -> NestJS API (backend/)
        -> PostgreSQL (Prisma)
        -> optional Redis / BullMQ
        -> private file storage
        -> Google Play Billing, Gemini/OpenAI, Google, Comnexa OTP, FCM
```

## Frontend

- React 19, TypeScript, Tailwind, TanStack Router and Query.
- Screens stay in `src/features`. Routes stay thin.
- UI talks only to `services` from `src/services`.
- Mock services remain available for preview. Production uses HTTP services.

## Backend

- NestJS REST API under `/api/v1`.
- JWT access tokens (15 minutes) and rotating refresh tokens.
- Role guards on employer, consultancy, publisher and admin routes.
- Prisma models cover users, jobs, applications, gigs, wallet ledger, memberships, community, CV distribution, AI usage, audit logs and settings.
- Swagger is served at `/api/docs`.

## Trust boundaries

- The frontend never receives Google Play service-account JSON, Gemini, OpenAI or database secrets.
- Membership activates only after the API verifies the Google Play purchase token.
- Wallet balances are computed from immutable ledger rows.
- Consultancy and employer CV access requires recorded candidate consent.
