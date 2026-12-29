CONNECT HOSTING CLOUD — PHASE 2.3 AUTHENTICATION FOUNDATION
==========================================================

Includes
--------
- Customer registration and sign-in pages.
- Scrypt password hashing using Node.js built-in crypto (no password stored in plain text).
- Email-verification tokens stored only as SHA-256 hashes, expiring after 24 hours.
- Local-only verification link printed to the Next.js development terminal.
- Opaque random session tokens; only SHA-256 token hashes are stored in PostgreSQL.
- HttpOnly, SameSite=Lax session cookie; Secure is enabled in production.
- Session expiry after 7 days and a maximum of five active sessions per user.
- Same-origin checks for state-changing authentication requests.
- JSON request body size limit, input validation and database-backed authentication attempt limits.
- Audit records for registration, successful/failed login, email verification and logout.
- Account page for checking session and signing out.
- Customer dashboard avatar links to the account page.

Important limitations
---------------------
- PostgreSQL is required. This computer did not have PostgreSQL installed when this phase was prepared.
- Run the provided Prisma migrations under database/schema/migrations before testing registration/login.
- Registration is deliberately enabled only in NODE_ENV=development. Production registration returns HTTP 503 until a verified email-delivery provider is integrated. Do not remove this guard or activate unverified accounts.
- The local verification link appears only in the terminal running `npm.cmd run dev`. It is not returned in the browser response.
- The main dashboard is still a development preview and is not yet protected by a login redirect. Any future customer data or hosting operation API must require a valid session and per-customer authorization.
- This is an authentication foundation, not a production security certification. Production requires email provider, edge/WAF rate limits, trusted-proxy configuration, MFA, password recovery, session management UI, security testing and operational monitoring.

Install
-------
1. Stop the dev server with Ctrl+C.
2. Back up the current project (the install steps below also back up files they replace).
3. Apply the ZIP files to the project root, preserving the top-level `connect-hosting-cloud` folder.
4. Generate AUTH_RATE_LIMIT_SECRET and add it to the root `.env` (instructions in the chat response).
5. Run `npm.cmd install` if workspace dependencies are not installed.
6. Run `npm.cmd run db:generate`.
7. Install/configure PostgreSQL, create the local database and set DATABASE_URL in the root `.env`.
8. Run `npm.cmd run db:deploy` to apply the included migration.
9. Run `npm.cmd run typecheck` and `npm.cmd run dev`.

Routes
------
GET  /api/auth/me
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/verify-email

Pages
-----
/login
/register
/verify-email?token=...
/account
