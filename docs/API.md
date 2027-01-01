# API

Base path: `/api/v1`. Interactive docs: `/api/docs`.

## Auth

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/otp/send` | Sends a Comnexa OTP to a 10-digit Indian mobile for login or signup. The Play review number `9111122222` / `919111122222` skips OTP and returns a session |
| POST | `/auth/otp/verify` | Checks the OTP and returns a session. The Play review number skips OTP |
| POST | `/auth/refresh` | Rotates the refresh token |
| POST | `/auth/role` | Sets the signed-in user's role |
| POST | `/auth/logout` | Ends the current session |
| GET | `/auth/me` | Current user |
| GET | `/admin/integrations/comnexa` | Masked Comnexa settings for admins |
| PUT | `/admin/integrations/comnexa` | Updates Comnexa API key, channel, base URL and enabled flag |

Sign-in uses mobile OTP only.

## Frontend contracts

The existing service methods map to the paths in `src/services/api/endpoints.ts`. Authenticated routes include `/me/profile`, `/me/onboarding`, `/me/account`, `/me/resume`, `/employer/jobs`, `/employer/company`, `/recruitment/*`, `/consultancy/*`, `/me/wallet/method`, `/me/interview-practice`, `/me/agent/usage` and `/admin/:section/:id/action`.

Errors use `{ statusCode, message }`. Protected routes require `Authorization: Bearer <accessToken>`.
