# Frontend routes

Routing is file-based (TanStack Router): each file in `src/routes` is one URL. Route files are thin — they set the page title and render a screen from `src/features`.

Layout files `candidate.tsx`, `employer.tsx`, `consultancy.tsx`, `publisher.tsx` and `admin.tsx` wrap their child routes in the role's navigation shell. Those areas, plus `/onboarding`, open the login screen when no session is stored. After login, the app returns to the page the user tried to open. Public pages stay readable without an account. Applying for a job or gig, and saving a job, also ask the visitor to log in first.


## Public

| URL | Screen | Route file |
| --- | --- | --- |
| `/` | Home | `src/routes/index.tsx` |
| `/about` | About Us | `src/routes/about.tsx` |
| `/blog` | Blog | `src/routes/blog.tsx` |
| `/career-tools` | Career Tools | `src/routes/career-tools.tsx` |
| `/community` | Community | `src/routes/community.tsx` |
| `/companies/$companyId` | Company & Trust Score | `src/routes/companies.$companyId.tsx` |
| `/contact` | Contact Us | `src/routes/contact.tsx` |
| `/employers` | For Employers | `src/routes/employers.tsx` |
| `/faq` | FAQ | `src/routes/faq.tsx` |
| `/gigs` | Find Gigs | `src/routes/gigs.index.tsx` |
| `/gigs/$gigId` | Gig Details | `src/routes/gigs.$gigId.tsx` |
| `/how-it-works` | How It Works | `src/routes/how-it-works.tsx` |
| `/jobs` | Find Jobs | `src/routes/jobs.index.tsx` |
| `/jobs/$jobId` | Job Details | `src/routes/jobs.$jobId.tsx` |
| `/preview` | Role Preview | `src/routes/preview.tsx` |
| `/pricing` | Free access | `src/routes/pricing.tsx` |
| `/privacy` | Privacy Policy | `src/routes/privacy.tsx` |
| `/recruitment-partners` | Recruitment Partners | `src/routes/recruitment-partners.tsx` |
| `/ads-policy` | Ads Policy | `src/routes/ads-policy.tsx` |
| `/refund-policy` | Refund Policy | `src/routes/refund-policy.tsx` |
| `/delete-account` | Delete account | `src/routes/delete-account.tsx` |
| `/success-stories` | Success Stories | `src/routes/success-stories.tsx` |
| `/terms` | Terms of Service | `src/routes/terms.tsx` |

## Auth

| URL | Screen | Route file |
| --- | --- | --- |
| `/auth/forgot-password` | Redirects to mobile login | `src/routes/auth.forgot-password.tsx` |
| `/auth/login` | Mobile OTP log in. Optional `redirect` returns the user to that page after OTP. | `src/routes/auth.login.tsx` |
| `/auth/reset-password` | Redirects to mobile login | `src/routes/auth.reset-password.tsx` |
| `/auth/role` | Choose Your Role | `src/routes/auth.role.tsx` |
| `/auth/sign-up` | Mobile OTP sign up | `src/routes/auth.sign-up.tsx` |
| `/auth/verify-email` | Redirects to mobile sign up | `src/routes/auth.verify-email.tsx` |
| `/auth/verify-phone` | Verify mobile OTP | `src/routes/auth.verify-phone.tsx` |
| `/onboarding` | Profile Setup | `src/routes/onboarding.tsx` |

## Job Seeker

| URL | Screen | Route file |
| --- | --- | --- |
| `/candidate` | Overview | `src/routes/candidate.index.tsx` |
| `/candidate/agent` | AI Job Agent | `src/routes/candidate.agent.tsx` |
| `/candidate/applications` | My Applications | `src/routes/candidate.applications.tsx` |
| `/candidate/apply-for-me` | Apply For Me | `src/routes/candidate.apply-for-me.tsx` |
| `/candidate/assessments` | Skill Assessments | `src/routes/candidate.assessments.tsx` |
| `/candidate/career-tools` | Career Tools | `src/routes/candidate.career-tools.tsx` |
| `/candidate/checkout` | Redirects to free access while memberships are not on sale | `src/routes/candidate.checkout.tsx` |
| `/candidate/command-center` | Career Command Center | `src/routes/candidate.command-center.tsx` |
| `/candidate/community` | Community | `src/routes/candidate.community.tsx` |
| `/candidate/cv-distribution` | CV Distribution | `src/routes/candidate.cv-distribution.tsx` |
| `/candidate/diagnosis` | Why Am I Not Getting Hired? | `src/routes/candidate.diagnosis.tsx` |
| `/candidate/earn` | Earn While Searching | `src/routes/candidate.earn.tsx` |
| `/candidate/gigs` | Gigs & Tasks | `src/routes/candidate.gigs.tsx` |
| `/candidate/interview` | AI Interview Simulator | `src/routes/candidate.interview.tsx` |
| `/candidate/jobs` | Find Jobs | `src/routes/candidate.jobs.tsx` |
| `/candidate/membership` | Free access | `src/routes/candidate.membership.tsx` |
| `/candidate/notifications` | Notifications | `src/routes/candidate.notifications.tsx` |
| `/candidate/opportunities` | Opportunity Exchange | `src/routes/candidate.opportunities.index.tsx` |
| `/candidate/opportunities/$opportunityId` | Opportunity Details | `src/routes/candidate.opportunities.$opportunityId.tsx` |
| `/candidate/passport` | Career Passport | `src/routes/candidate.passport.tsx` |
| `/candidate/radar` | Nearby Job Radar | `src/routes/candidate.radar.tsx` |
| `/candidate/rejection-recovery` | Rejection Recovery | `src/routes/candidate.rejection-recovery.tsx` |
| `/candidate/resume` | Resume | `src/routes/candidate.resume.tsx` |
| `/candidate/safety` | Job Application Protection | `src/routes/candidate.safety.tsx` |
| `/candidate/salary` | Salary Reality Check | `src/routes/candidate.salary.tsx` |
| `/candidate/saved` | Saved Jobs | `src/routes/candidate.saved.tsx` |
| `/candidate/settings` | Settings | `src/routes/candidate.settings.tsx` |
| `/candidate/tasks/$taskId` | Task Submission | `src/routes/candidate.tasks.$taskId.tsx` |
| `/candidate/wallet` | My Wallet | `src/routes/candidate.wallet.tsx` |

## Employer

| URL | Screen | Route file |
| --- | --- | --- |
| `/employer` | Employer Overview | `src/routes/employer.index.tsx` |
| `/employer/analytics` | Analytics | `src/routes/employer.analytics.tsx` |
| `/employer/applications` | Applications | `src/routes/employer.applications.tsx` |
| `/employer/billing` | Billing | `src/routes/employer.billing.tsx` |
| `/employer/candidates` | Candidates | `src/routes/employer.candidates.tsx` |
| `/employer/company` | Company Profile | `src/routes/employer.company.tsx` |
| `/employer/gigs` | Gigs & Tasks | `src/routes/employer.gigs.tsx` |
| `/employer/interviews` | Interviews | `src/routes/employer.interviews.tsx` |
| `/employer/jobs` | Manage Jobs | `src/routes/employer.jobs.tsx` |
| `/employer/pipeline` | Recruitment Pipeline | `src/routes/employer.pipeline.tsx` |
| `/employer/post-job` | Post a Job | `src/routes/employer.post-job.tsx` |
| `/employer/settings` | Settings | `src/routes/employer.settings.tsx` |
| `/employer/shortlisted` | Shortlisted | `src/routes/employer.shortlisted.tsx` |

## Consultancy

| URL | Screen | Route file |
| --- | --- | --- |
| `/consultancy` | Consultancy Overview | `src/routes/consultancy.index.tsx` |
| `/consultancy/activity` | Notes & Activity | `src/routes/consultancy.activity.tsx` |
| `/consultancy/candidates` | Candidate Database | `src/routes/consultancy.candidates.tsx` |
| `/consultancy/interviews` | Interviews | `src/routes/consultancy.interviews.tsx` |
| `/consultancy/placements` | Placements | `src/routes/consultancy.placements.tsx` |
| `/consultancy/profile` | Consultancy Profile | `src/routes/consultancy.profile.tsx` |
| `/consultancy/requirements` | Requirements | `src/routes/consultancy.requirements.tsx` |
| `/consultancy/settings` | Settings | `src/routes/consultancy.settings.tsx` |

## Task Publisher

| URL | Screen | Route file |
| --- | --- | --- |
| `/publisher` | Task Publisher Overview | `src/routes/publisher.index.tsx` |
| `/publisher/create` | Create a Task or Gig | `src/routes/publisher.create.tsx` |
| `/publisher/disputes` | Disputes | `src/routes/publisher.disputes.tsx` |
| `/publisher/expenses` | Expenses | `src/routes/publisher.expenses.tsx` |
| `/publisher/settings` | Settings | `src/routes/publisher.settings.tsx` |
| `/publisher/submissions` | Review Submissions | `src/routes/publisher.submissions.tsx` |
| `/publisher/tasks` | My Tasks | `src/routes/publisher.tasks.tsx` |

## Admin

| URL | Screen | Route file |
| --- | --- | --- |
| `/admin` | Admin Overview | `src/routes/admin.index.tsx` |
| `/admin/admin-team` | Admin · Admin Team | `src/routes/admin.admin-team.tsx` |
| `/admin/ads` | Admin · Ad Management | `src/routes/admin.ads.tsx` |
| `/admin/ai` | Admin · AI Management | `src/routes/admin.ai.tsx` |
| `/admin/analytics` | Admin · Analytics | `src/routes/admin.analytics.tsx` |
| `/admin/applications` | Admin · Applications | `src/routes/admin.applications.tsx` |
| `/admin/audit-log` | Admin · Audit Log | `src/routes/admin.audit-log.tsx` |
| `/admin/candidates` | Admin · Candidates | `src/routes/admin.candidates.tsx` |
| `/admin/community` | Admin · Community | `src/routes/admin.community.tsx` |
| `/admin/consultancies` | Admin · Consultancies | `src/routes/admin.consultancies.tsx` |
| `/admin/cv-distribution` | Admin · CV Distribution | `src/routes/admin.cv-distribution.tsx` |
| `/admin/employers` | Admin · Employers | `src/routes/admin.employers.tsx` |
| `/admin/gigs` | Admin · Gigs | `src/routes/admin.gigs.tsx` |
| `/admin/jobs` | Admin · Jobs | `src/routes/admin.jobs.tsx` |
| `/admin/memberships` | Admin · Memberships | `src/routes/admin.memberships.tsx` |
| `/admin/microtasks` | Admin · Microtasks | `src/routes/admin.microtasks.tsx` |
| `/admin/notifications` | Admin · Notifications | `src/routes/admin.notifications.tsx` |
| `/admin/opportunities` | Admin · Opportunities | `src/routes/admin.opportunities.tsx` |
| `/admin/payments` | Admin · Payments | `src/routes/admin.payments.tsx` |
| `/admin/payouts` | Admin · Payouts | `src/routes/admin.payouts.tsx` |
| `/admin/recruiter-outreach` | Admin · Recruiter Outreach | `src/routes/admin.recruiter-outreach.tsx` |
| `/admin/referrals` | Admin · Referrals | `src/routes/admin.referrals.tsx` |
| `/admin/reports` | Admin · Reports | `src/routes/admin.reports.tsx` |
| `/admin/settings` | Admin · Settings | `src/routes/admin.settings.tsx` |
| `/admin/support` | Admin · Support | `src/routes/admin.support.tsx` |
| `/admin/task-submissions` | Admin · Task Submissions | `src/routes/admin.task-submissions.tsx` |
| `/admin/wallet` | Admin · Wallet | `src/routes/admin.wallet.tsx` |
