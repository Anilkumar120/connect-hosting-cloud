# Connect Hosting Cloud

A security-first hosting platform being developed in phases. This repository is a modular monolith foundation; services should be separated only when scale and operational needs justify it.

## Current phase
**Phase 2 — Frontend + Backend + PostgreSQL schema foundation.**

### Requirements
- Node.js 24.20.0 or later in the 24.x line
- npm 11.19.0 or later
- PostgreSQL for database-backed features

### Windows PowerShell setup
Run from `D:\connect-hosting-cloud`:

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run check:structure
npm.cmd run check:phase2
npm.cmd run db:generate
npm.cmd run dev
```

Open `http://localhost:3000`.

Before database-backed features are used, edit `.env` with a local PostgreSQL connection string, create the local database, start PostgreSQL, then run:

```powershell
npm.cmd run db:migrate
```

Do not use production credentials for local development. Do not commit `.env`.

### Useful scripts
- `npm.cmd run dev` — start customer portal development server
- `npm.cmd run build` — production build check
- `npm.cmd run typecheck` — TypeScript check
- `npm.cmd run check:structure` — scaffold verification
- `npm.cmd run db:generate` — generate Prisma client
- `npm.cmd run db:migrate` — create/apply local development migration
- `npm.cmd run db:studio` — open Prisma Studio for the configured database

### Scope and security
See `docs/phase2/PHASE2_SCOPE.md`, `docs/security/SECURITY_BASELINE.md` and `docs/security/THREAT_MODEL.md`. A passing structure check does not mean the application is production-ready or hack-proof.
"# connect-hosting-cloud" 
