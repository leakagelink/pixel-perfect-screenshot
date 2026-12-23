# Deployment

## Local

1. Install PostgreSQL 16 and create database `kaamsetu`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_ACCESS_SECRET`.
3. `cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run start:dev`
4. Copy `.env.example` to `.env`, set `VITE_USE_MOCKS=false`, then run the frontend.

Docker Compose is in `backend/docker-compose.yml` for hosts that have Docker.

## MilesWeb

The Cloud Startup plan runs this app as two Node.js processes plus PostgreSQL.

| Host | App | Startup file |
| --- | --- | --- |
| `https://nearkaam.online` | Frontend | `start-node.js` |
| `https://api.nearkaam.online` | Backend | `app.js` in `backend/` |

`www.nearkaam.online` should alias the frontend. Keep secrets in the host environment, never in git.

### Database

Create a PostgreSQL database and user in mPanel. Example `DATABASE_URL`:

```text
postgresql://DB_USER:DB_PASSWORD@localhost:5432/DB_NAME?schema=public
```

### Backend Node.js app

- Domain: `api.nearkaam.online`
- Application root: `backend`
- Node.js: 20 or 22
- Startup file: `app.js`
- Install: `npm install`
- Build: `npm run build`
- Release commands: `npx prisma migrate deploy`

Required environment:

```text
NODE_ENV=production
DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@localhost:5432/DB_NAME?schema=public
JWT_ACCESS_SECRET=long-random-secret
CORS_ORIGINS=https://nearkaam.online,https://www.nearkaam.online
COMNEXA_API_KEY=your-comnexa-key
COMNEXA_BASE_URL=https://comnexaapi.com/api/v1
BOOTSTRAP_ADMIN_EMAIL=admin@nearkaam.online
BOOTSTRAP_ADMIN_PASSWORD=strong-password
BOOTSTRAP_ADMIN_PHONE=10-digit-mobile
```

First launch only: `ALLOW_PRODUCTION_SEED=true npx prisma db seed`.

Health check: `GET https://api.nearkaam.online/api/v1/health`.

### Frontend Node.js app

Set these **before** `npm run build`, because Vite inlines `VITE_*` values:

```text
VITE_API_BASE_URL=https://api.nearkaam.online/api/v1
VITE_USE_MOCKS=false
VITE_ADMOB_USE_TEST_ADS=true
```

- Domain: `nearkaam.online`
- Application root: repository root
- Node.js: 20 or 22
- Install: `npm install`
- Build: `npm run build`
- Startup file: `start-node.js`

The production build targets Nitro `node-server` and writes `.output/server/index.mjs`.

### Release

Push to GitHub, rebuild both Node.js apps, then run `npx prisma migrate deploy` on the backend.

Backup: `pg_dump` of the production database, stored off-box. Restore with `psql` onto a clean database, then run migrations.
