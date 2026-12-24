# Important workflows

| Workflow | Where | Notes for the backend |
| --- | --- | --- |
| Sign up or log in with mobile OTP → choose role → onboarding (9 steps) | `/auth/*`, `/onboarding` | Email and password screens are removed. OTP is sent through Comnexa. Preview mode accepts `123456`. |
| Search jobs → job details → apply / save / report | `/jobs`, `/jobs/:id` | Filters live in the URL. Apply and save update demo data. Application status tracker reads `Application.status`. |
| AI Job Agent chat | `/candidate/agent` | Replies are scripted in the mock `AgentService`. |
| Apply For Me | `/candidate/apply-for-me` | Recommend → review → explicit approval checkbox → record. Never submit without approval. |
| Opportunity Exchange | `/candidate/opportunities` | Share (goes to "Under review"), express interest, status tracking. The non-transferable warning must stay. |
| Gig → accept → submit proof → publisher review → wallet | `/gigs/:id`, `/candidate/tasks/:id`, `/publisher/submissions`, `/candidate/wallet` | Reject and dispute require feedback. Earnings stay pending until approval. |
| Withdrawal | `/candidate/wallet` | Minimum ₹500 and not above the available balance (client-side check mirrors the server rule). |
| Membership → checkout | `/pricing`, `/candidate/membership`, `/candidate/checkout` | Paid plans are bought in the Android app with Google Play Billing (`career_plus`, `career_pro`, `career_premium`). The website does not take membership payments. The API activates a plan only after Google verifies the purchase token. Gig wallet payouts stay separate. |
| CV distribution and consent | `/candidate/cv-distribution`, Settings → Privacy & consent | Sharing must respect consent switches. |
| Employer hiring | `/employer/post-job` (4-step wizard), candidates drawer, pipeline board, interviews | Stage changes update demo data. Publishing and invitations need the backend. |
| Consultancy CRM | `/consultancy/*` | CV preview is locked without candidate consent. |
| Admin management | `/admin/*` | Generic table with search, filters, sorting, pagination, bulk actions with confirmation and a detail drawer with activity history. Status changes are local. |
