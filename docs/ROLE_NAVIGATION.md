# Role-specific navigation

Defined in `src/constants/navigation.ts` (menus) and `src/constants/roles.ts` (roles and home pages). `PortalLayout` renders the menu for the active role.

| Role | Home | Menu |
| --- | --- | --- |
| Job Seeker | `/candidate` | Overview, Find Jobs, My Applications, Saved Jobs, AI Job Agent, Opportunity Exchange, Gigs & Tasks, Career Tools, Resume, Career Passport, Community, My Wallet, Membership, Notifications, Settings · Explore: Career Command Center, Apply For Me, Nearby Job Radar, Earn While Searching, Job Safety. Phones also get a bottom bar (Home, Jobs, Gigs, Agent, More). |
| Employer | `/employer` | Overview, Company Profile, Post a Job, Manage Jobs, Applications, Candidates, Shortlisted, Interviews, Recruitment Pipeline, Gigs & Tasks, Billing, Analytics, Settings. Phones: Home, Jobs, People, Pipeline, More. |
| Recruitment Consultancy | `/consultancy` | Overview, Consultancy Profile, Requirements, Candidate Database, Interviews, Placements, Notes & Activity, Settings. Phones: Home, Roles, People, Interviews, More. |
| Task Publisher | `/publisher` | Overview, Create Task or Gig, My Tasks, Review Submissions, Disputes, Expenses, Settings. Phones: Home, Create, Tasks, Review, More. |
| Platform Administrator | `/admin` | Overview · People: Candidates, Employers, Consultancies · Hiring: Jobs, Applications, Opportunities, Referrals · Gig marketplace: Gigs, Microtasks, Task Submissions · Money: Wallet, Payouts, Memberships, Payments · Career services: CV Distribution, Recruiter Outreach · Operations: Community, Reports, Support, Notifications, Ad Management, AI Management, Analytics, Settings. Phones: Home, Jobs, People, Money, More. |
| Super Administrator | `/admin` | Everything above, plus Admin Team and Audit Log. Phones use the same bottom bar as administrators. |

Public pages on phones use a bottom bar: Home, Jobs, Gigs, Community, Account. Account opens the full site menu, login and sign-up. Large footers stay on desktop.

The role switcher in the top bar and the `/preview` page change the previewed role. This is not authorization: any URL can be opened directly. Real access control belongs to the backend.
