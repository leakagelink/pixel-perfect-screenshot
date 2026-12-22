# KaamSetu — employment, career and gig ecosystem (frontend)

A complete frontend for a multi-role Indian employment platform: public website, sign-in screens, and workspaces for job seekers, employers, recruitment consultancies, task publishers and administrators. It runs entirely on demo data; the backend is built separately.

## Run

```bash
bun install
bun run dev        # http://localhost:8080
bunx vitest run    # business-rule tests
```

## Handover documents

- `docs/API_INTEGRATION_GUIDE.md` — how to replace mock services with real API calls
- `docs/API_ENDPOINTS.md` — endpoints the frontend expects
- `docs/ROUTES.md` — every URL and its route file
- `docs/MOCK_DATA.md` — demo data and its structures
- `docs/COMPONENTS.md` — component inventory and conventions
- `docs/ROLE_NAVIGATION.md` — menus per role
- `docs/WORKFLOWS.md` — key user flows

## Folder structure

```text
src/
  app/          preview state (role, plan, theme)
  components/   ui, common, cards, charts, forms, modals, layout, navigation, advertising
  features/     one folder per module (jobs, gigs, ai-career, wallet, admin, …)
  routes/       one thin file per URL
  services/     api (contracts, endpoints, HTTP client) and mock (demo data)
  hooks/        queries, actions, saved jobs, pagination
  types/        data models
  constants/    brand, plans, navigation, roles, catalog, content
  utils/        formatting, filters, status colours, pipeline maths
  config/       environment
```
