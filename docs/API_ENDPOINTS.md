# Required API endpoints

Relative to `VITE_API_BASE_URL`. Each row maps one method of a service contract (`src/services/api/contracts.ts`) to an endpoint (`src/services/api/endpoints.ts`). Response types are in `src/types`.

| Service method | Method | Path | Returns |
| --- | --- | --- | --- |
| jobs.list | GET | /jobs | Job[] |
| jobs.get | GET | /jobs/:id | Job |
| jobs.listCompanies / getCompany | GET | /companies, /companies/:id | Company[] / Company |
| jobs.listApplications | GET | /me/applications | Application[] |
| jobs.withdraw | POST | /me/applications/:id/withdraw | Application |
| jobs.listInterviews | GET | /me/interviews | Interview[] |
| jobs.listSavedIds / toggleSaved | GET, POST | /me/saved-jobs | string[] |
| jobs.apply | POST | /jobs/:id/applications | Application |
| employer.company / saveCompany | GET, PUT | /employer/company | EmployerCompany |
| employer.jobs / createJob | GET, POST | /employer/jobs | EmployerJob[] / EmployerJob |
| employer.setJobOpen | POST | /employer/jobs/:id/status | EmployerJob |
| gigs.list / get | GET | /gigs, /gigs/:id | Gig[] / Gig |
| gigs.acceptGig | POST | /gigs/:id/accept | WorkerTask |
| gigs.listMyTasks / getMyTask | GET | /me/tasks, /me/tasks/:id | WorkerTask[] / WorkerTask |
| gigs.submitTask | POST | /me/tasks/:id/submission | WorkerTask |
| gigs.disputeTask | POST | /me/tasks/:id/dispute | WorkerTask |
| publisher.listTasks / createTask | GET, POST | /publisher/tasks | PublisherTask[] / PublisherTask |
| publisher.listSubmissions | GET | /publisher/submissions | Submission[] |
| publisher.reviewSubmission | POST | /publisher/submissions/:id/review | Submission |
| opportunities.list / get / share | GET, GET, POST | /opportunities, /opportunities/:id | Opportunity[] / Opportunity |
| opportunities.expressInterest | POST | /opportunities/:id/interest | Opportunity |
| opportunities.interests | GET | /opportunities/:id/interests | OpportunityInterestItem[] |
| opportunities.setInterestStatus | PATCH | /opportunities/:id/interests/:interestId | OpportunityInterestItem[] |
| community.listPosts / createPost | GET, POST | /community/posts | CommunityPost[] / CommunityPost |
| community.toggleLike / toggleFollow / addComment / report | POST | /community/posts/:id/like, /follow, /comments, /report | CommunityPost |
| community.deletePost | DELETE | /community/posts/:id | `{ ok }` |
| wallet.summary | GET | /me/wallet | WalletSummary |
| wallet.transactions | GET | /me/wallet/transactions | Transaction[] |
| wallet.payouts / requestWithdrawal | GET, POST | /me/wallet/payouts | Payout[] / Payout |
| wallet.earningsSeries | GET | /me/wallet/earnings | SeriesPoint[] |
| wallet.payoutMethod / savePayoutMethod | GET, PUT | /me/wallet/method | PayoutMethod |
| subscription.current | GET | /me/subscription | Subscription |
| subscription.invoices | GET | /me/invoices | Invoice[] |
| subscription.checkout | POST | /subscriptions/checkout | 503 — memberships use Google Play |
| subscription.confirmPlayPurchase | POST | /subscriptions/play/confirm | Subscription |
| subscription.cancel | POST | /subscriptions/cancel | Subscription |
| (plan catalogue) | GET | /plans | Plan[] |
| career.assessments | GET | /me/assessments | Assessment[] |
| career.assessmentQuestions | GET | /me/assessments/:id/questions | AssessmentQuestion[] |
| career.submitAssessment | POST | /me/assessments/:id/submit | AssessmentResult |
| career.diagnosis | GET | /me/career-diagnosis | DiagnosisFactor[] |
| career.salaryBenchmarks | GET | /salary-benchmarks | SalaryBenchmark[] |
| career.cvDistribution | GET | /me/cv-distribution | CvDistributionItem[] |
| career.rejections | GET | /me/rejections | Rejection[] |
| career.passport / savePassport | GET, PUT | /me/passport | CareerPassport |
| career.interviewQuestions | GET | /interview-questions | InterviewQuestion[] |
| career.interviewPractice / saveInterviewPractice | GET, POST | /me/interview-practice | InterviewPractice[] / InterviewPractice |
| career.weeklyActivity | GET | /me/activity/weekly | SeriesPoint[] |
| safety.reports / submitReport | GET, POST | /me/safety-reports | SafetyReport[] / SafetyReport |
| safety.alerts | GET | /safety-alerts | ScamAlert[] |
| notifications.list | GET | /me/notifications | NotificationItem[] |
| notifications.markRead / markAllRead | POST | /me/notifications/:id/read, /me/notifications/read-all | NotificationItem[] |
| recruitment.candidates | GET | /recruitment/candidates | CandidateProfile[] |
| recruitment.setStage | PATCH | /recruitment/candidates/:id/stage | CandidateProfile |
| recruitment.resume | GET | /recruitment/candidates/:id/resume | CandidateResume |
| recruitment.interviews / scheduleInterview | GET, POST | /recruitment/interviews | Interview[] / Interview |
| recruitment.updateInterview | PATCH | /recruitment/interviews/:id | Interview |
| consultancy.profile / saveProfile | GET, PUT | /consultancy/profile | ConsultancyProfile |
| consultancy.requirements / addRequirement | GET, POST | /consultancy/requirements | Requirement[] / Requirement |
| consultancy.setRequirementStatus | PATCH | /consultancy/requirements/:id | Requirement |
| consultancy.notes / addNote | GET, POST | /consultancy/notes | RecruiterNote[] / RecruiterNote |
| account.settings / updateSettings | GET, PATCH | /me/profile | AccountSettings |
| account.completeOnboarding | POST | /me/onboarding | session profile |
| account.deleteAccount | DELETE | /me/account | `{ ok }` |
| account.tickets / createTicket | GET, POST | /me/support | SupportTicket[] / SupportTicket |
| account.agentUsage | GET | /me/agent/usage | AgentUsage |
| account.claimAdReward | POST | /me/agent/reward | AgentUsage |
| account.reportAgentReply | POST | /me/agent/report | `{ ok }` |
| admin.metrics | GET | /admin/metrics | AdminMetric[] |
| admin.dataset(section) | GET | /admin/:section | AdminDataset |
| admin.act | POST | /admin/:section/:id/action | `{ ok }` |
| admin.growthSeries | GET | /admin/analytics/growth | SeriesPoint[] |
| agent.history / send / clear | GET, POST, DELETE | /me/agent/messages | AgentMessage[] |
| auth.sendOtp | POST | /auth/otp/send | `{ ok, phone }` or a session when the Play review number skips OTP |
| auth.verifyOtp | POST | /auth/otp/verify | session |
| auth.setRole | POST | /auth/role | session user |
| auth.logout | POST | /auth/logout | `{ ok }` |
| admin.getComnexaSettings / updateComnexaSettings | GET, PUT | /admin/integrations/comnexa | ComnexaSettings |

Lists are currently filtered, sorted and paginated in the browser (`src/utils/filters.ts`, `DataTable`). For large data sets, move these to query parameters on the list endpoints.
