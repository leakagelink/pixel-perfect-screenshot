# Component inventory

| Folder | Components |
| --- | --- |
| `src/components/ui` | shadcn/ui primitives (button, dialog, sheet, select, tabs, table, slider, switch, …) |
| `src/components/common` | `PageHeader`, `Panel`, `StatCard`, `StatGrid`, `InitialsAvatar`, `DetailList` (page.tsx) · `Pill`, `StatusBadge`, `VerifiedBadge`, `DemoBadge`, `AdFreeBadge`, `IllustrativeNote` (badges.tsx) · `Async`, `EmptyState`, `ErrorState`, `LoadingCards`, `LoadingRows` (states.tsx) · `DataTable` · `FilterSelect` · `Pager` · `ProgressRing`, `MeterBar` · `Timeline` · `BrandLogo` · `IndependenceNotice` (no government affiliation disclaimer) |
| `src/components/cards` | `JobCard`, `GigCard`, `PlanCard` |
| `src/components/charts` | `TrendChart`, `BarsChart`, `DonutChart` |
| `src/components/forms` | `TextField`, `TextAreaField` (React Hook Form friendly, with error text) |
| `src/components/modals` | `ConfirmDialog` |
| `src/components/layout` | `PublicLayout`, `PublicPage`, `PortalLayout`, `AuthLayout` |
| `src/components/navigation` | `RoleSwitcher`, `ThemeToggle`, `AppTabBar` (phone bottom tabs) |
| `src/components/advertising` | `AdSlot` (banner, native, interstitial placeholders), `RewardedAdCard` |

AdMob unit IDs live in `src/constants/ads.ts`. In the Android app, `AdSlot` asks `window.NearKaamAds` to show the matching banner or native unit. Native ads appear in job, gig and community lists. Interstitials are reserved for after a successful application, never on app close.

Shared feature pieces: `JobSearch`, `GigSearch`, `ApplicationTracker`, `ReportDialog`, `ResumeSheet`, `MapPlaceholder` (replaceable with a real map provider), `CandidateManagementPage`, `ScheduleInterviewDialog`, `PlanComparison`, `AdminSectionPage` (generic admin table + detail drawer).

Conventions:

- Design tokens (colours, fonts, shadows, glass) are in `src/styles.css`; components use token classes only. Light and dark themes share the same tokens.
- Status colours are decided in one place: `src/utils/status.ts`.
- Formatting (INR, lakhs per annum, dates) is in `src/utils/format.ts`.
- Screens load data with `useQuery(q.something())` wrapped in `<Async>` for loading, error and empty states.
