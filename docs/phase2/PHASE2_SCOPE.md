# Phase 2 — Full-stack application foundation

## Included
- Next.js customer portal with responsive dashboard UI.
- Backend Route Handlers for application health and database health.
- PostgreSQL Prisma schema for users, hosting plans and audit logs.
- Prisma client singleton for server-side database access.
- Basic response/security headers and removal of the `X-Powered-By` header.
- Workspace scripts for development, type-checking, build and Prisma operations.

## Not yet enabled
- Real customer registration/login, password reset, MFA or sessions.
- Billing, payment gateway, domain registration, hosting provisioning or terminal execution.
- Admin/support authorization and customer data access.
- Production deployment or production security certification.

Buttons and navigation marked as planned are intentionally disabled. Do not put production credentials in `.env` or expose privileged server operations through browser code.

## Local setup
1. Install a supported local PostgreSQL server when permitted by your device administrator, or provision an isolated development database you control.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to the local development database.
3. Run `npm.cmd install` from the repository root.
4. Run `npm.cmd run db:generate`.
5. Run `npm.cmd run db:migrate` after PostgreSQL is running and the database exists.
6. Run `npm.cmd run dev` and open `http://localhost:3000`.

The dashboard preview can be reviewed after dependencies are installed. The database health endpoint returns HTTP 503 until PostgreSQL is configured and reachable.

## API endpoints
- `GET /api/health` — application liveness check; no private configuration is returned.
- `GET /api/health/database` — local database connectivity check; raw database errors and credentials are never returned.

## Security notes
- Prisma queries run only on the server; do not import `src/lib/prisma.ts` into client components.
- Store only password hashes in `User.passwordHash`; a complete registration/authentication flow is not part of this phase.
- Never expose database connection strings, server-agent credentials, payment secrets, or session secrets to `NEXT_PUBLIC_*` variables.
- Security headers are a baseline only. CSP, authentication, authorization, CSRF protections, dependency scanning, rate limits and penetration testing must be completed before production.
