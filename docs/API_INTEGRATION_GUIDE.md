# API integration guide (for the backend team)

This project is the frontend only. Every screen works today against in-memory demo data. Nothing here talks to a server.

## How data flows

```text
Screen (src/features/*)
  -> query / action hooks (src/hooks/queries.ts, src/hooks/use-action.ts)
    -> services (src/services/index.ts)
      -> mock implementation (src/services/mock)        <- used now
      -> HTTP implementation (src/services/api)         <- you add this
```

UI code imports only `services` from `@/services` and types from `@/types`. It never imports `src/services/mock`.

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for the real API | `https://api.yourdomain.com/api/v1` (placeholder) |
| `VITE_USE_MOCKS` | `false` switches to HTTP services | mocks on |

Both are read in `src/config/env.ts`. Copy `.env.example` to `.env`.

## Replacing a mock service with a real one

1. Open `src/services/api/contracts.ts` and find the interface for the module (for example `GigsService`). This is the contract the UI relies on.
2. In `src/services/api/http-services.ts`, add an object implementing that interface with `http.get/post/...` from `http-client.ts`. `jobs` is already written as the reference.
3. Add it to the exported `httpServices` object.
4. Set `VITE_USE_MOCKS=false`. Modules present in `httpServices` use the API; the rest stay on mocks, so you can migrate one module at a time.
5. If the backend returns a different shape, map it inside the HTTP service so `src/types` and the screens stay unchanged.

Suggested paths are in `src/services/api/endpoints.ts` and listed in `API_ENDPOINTS.md`. They are proposals, not a fixed API.

## Authentication

- `AuthService` uses mobile OTP. Preview mode accepts `123456`. Live mode calls `/auth/otp/send` and `/auth/otp/verify`, which send and check the code through Comnexa on the server. The Play review number `9111122222` skips OTP.
- Call `setAuthTokenProvider()` (in `http-client.ts`) once the backend issues sessions, so every request carries the token.
- Role switching (`src/app/app-state.tsx`, the role switcher and `/preview`) is a development preview. Replace it with the signed-in user's real role and enforce permissions on the server.

## Actions that intentionally do not succeed yet

`notifyBackendNeeded()` and `BackendNotConnectedError` mark every control whose real behaviour needs a server (payments, sign-in, sending messages, publishing jobs, saving settings, downloads, uploads). Search the code for `notifyBackendNeeded` to get the full list; replace each call with a service method.

Actions that do change demo data (save job, apply, like, comment, withdraw, review submission, move candidate stage, create task…) go through `useAction`, which refreshes the affected queries and shows a "demo mode" note. Once the HTTP service exists they work unchanged; remove the note in `use-action.ts`.

## Things the backend must own

- Payments and invoices (checkout currently never charges).
- Wallet balances, payouts and the minimum withdrawal rule (`MIN_WITHDRAWAL` in `wallet-page.tsx` mirrors it client-side for validation only).
- Plan catalogue (`src/constants/plans.ts`) — serve it from the API so admin edits take effect.
- AI replies (`AgentService`), assessment scoring, interview feedback and career diagnosis.
- File uploads (resume, task proof): the UI only keeps file names.
- CV consent enforcement: consultancies must never receive a CV without consent.
- Ads: web shows labelled placeholders (`src/components/advertising/ad-slot.tsx`, with `data-ad-slot` ids). AdMob runs in the native Android app through `window.NearKaamAds`. Unit IDs are in `src/constants/ads.ts`. App-close ads are not used.

## Technology notes

- React 19 + TypeScript + Vite + Tailwind CSS v4, TanStack Router (file-based) and TanStack Query, React Hook Form + Zod, lucide-react, Recharts.
- The brief asked for React Router and a `src/pages` folder. This platform's web apps use TanStack Router, so pages are files in `src/routes` and screens live in `src/features`. See `ROUTES.md`.
- Tests: `bunx vitest run` (business rules in `src/test/business-rules.test.ts`).
