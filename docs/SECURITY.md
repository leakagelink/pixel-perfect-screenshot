# Security

- Sign-up and login use a Comnexa SMS OTP. The Comnexa API key stays on the server and is never returned in full to the admin UI.
- Play Store review login for `9111122222` skips SMS OTP and opens a candidate account. All other numbers still need OTP.
- Access tokens expire in 15 minutes; refresh tokens rotate and are stored hashed.
- OTP checks allow 5 attempts and expire after 10 minutes.
- Helmet, CORS allow-list, request throttling and validation pipes are enabled.
- Role checks run on the server. Frontend role switching is preview-only.
- Resumes are stored as private files.
- CV access for consultancies requires verification and candidate consent.
- Memberships are activated only after Google Play verifies the purchase token. Legacy Razorpay webhooks remain signature-checked.
- Wallet credits use idempotency keys and only happen after task approval.
- Only private-sector listings are allowed. `backend/src/common/listing-policy.ts` rejects and hides government jobs, exams and schemes in jobs, companies, gigs, opportunities, community posts and AI replies. `src/utils/listing-policy.ts` mirrors the same rules in the frontend.
- Account deletion anonymises the user and revokes sessions.
- Legal documents in the database are drafts until counsel review.
- Follow Indian DPDP expectations: consent records, export/deletion path, and no secret values in the repository.
