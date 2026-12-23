# KaamSetu — employment, career and gig ecosystem

KaamSetu keeps the existing Lovable frontend and adds a NestJS + PostgreSQL API in `backend/`.

## Frontend preview

```bash
bun install
bun run dev        # http://localhost:8080
```

By default the UI still uses mock services (`VITE_USE_MOCKS=true`).

## Full stack (local)

1. Install PostgreSQL and create database `kaamsetu`.
2. Copy `backend/.env.example` to `backend/.env` and set secrets.
3. Start the API:

```bash
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev    # http://localhost:3001/api/v1
```

4. Point the frontend at the API:

```bash
# .env
VITE_API_BASE_URL=http://localhost:3001/api/v1
VITE_USE_MOCKS=false
```

Swagger: `http://localhost:3001/api/docs`

## MilesWeb

See `docs/DEPLOYMENT.md`. Production hosts are `https://nearkaam.online` and `https://api.nearkaam.online`.

## Documents

- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
- `docs/API.md`
- `docs/DEPLOYMENT.md`
- `docs/INTEGRATIONS.md`
- `docs/SECURITY.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/API_INTEGRATION_GUIDE.md`
- `docs/ROUTES.md`
