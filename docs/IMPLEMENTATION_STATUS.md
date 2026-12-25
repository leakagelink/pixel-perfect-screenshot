# Implementation status

This is a living checklist. The Lovable UI is preserved. The NestJS API lives in `backend/`.

## Verified in this environment

- PostgreSQL schema migrated and configuration seed applied.
- API health, plans, sign-up, sign-in, `/auth/me`, wallet summary and admin RBAC checks passed.
- Membership plans are not on sale. The app is free. Play Billing code remains unused until memberships are offered again. AI fails closed without Gemini/OpenAI keys.
- Frontend production build succeeded.
- Browser login reached `/candidate` against the live API. Wallet showed ₹0 from the ledger, not mock balances.

## Done in this pass

- Separate NestJS API with Swagger, Helmet, throttling and JWT auth.
- Prisma schema covering the product entities.
- Auth: mobile OTP via Comnexa, refresh rotation, Google token verification when configured. Admins can update the Comnexa API key from Platform Settings.
- Jobs, companies, applications, saved jobs, interviews.
- Gigs, publisher tasks, submissions, approval credits.
- Wallet ledger, withdrawals, admin payout processing.
- Community, opportunities, career tools, notifications, safety reports.
- Membership catalogue, Google Play purchase verification, and consume after activation.
- AI provider abstraction with usage limits; fails closed without keys.
- Admin metrics and datasets from live tables.
- Frontend HTTP services for every existing contract.
- Auth, onboarding and settings wired when mocks are off.
- Unit tests for ledger, payments, entitlements and matching.
- Deployment and security docs.

## Still required before production launch

- PostgreSQL must be installed and migrated on the target host.
- Google Play in-app products `career_plus`, `career_pro`, `career_premium`, Play service-account JSON on the API host, Gemini/OpenAI, Google, SMTP and FCM credentials.
- Play Console AdMob app linking, and a release APK signed for store review. The debug Android app includes the AdMob SDK, the publisher app ID, and banner, native, rewarded and interstitial units. App-close ads are intentionally omitted.
- Full employer job-posting UI wiring for every `notifyBackendNeeded` control.
- End-to-end tests against a live database.
- Legal review of privacy, terms and agreements.
- MilesWeb plan verification.

Do not treat the product as launch-ready until those items are verified.
