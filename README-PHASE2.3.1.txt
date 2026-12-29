CONNECT HOSTING CLOUD — PHASE 2.3.1 ROLE ACCESS UPDATE

Apply after Phase 2.3 Authentication is installed.

- One shared /login page for customers, Admin and Super Admin; no role selection.
- Redirects according to the role returned by the authenticated backend session.
- Adds server-protected routes: /customer, /admin, /super-admin, /support, /billing, /operations.
- Existing dashboard UI is copied verbatim into DashboardClient.tsx and reused at /customer.
- Root / remains a non-sensitive local preview.
- No changes to globals.css, layout.tsx, database schema/migrations, or authentication API handlers.
- Public signup creates CUSTOMER only. This ZIP does not create a Super Admin user.

Install: stop dev server, back up project, extract ZIP contents into D:\connect-hosting-cloud, run `npm.cmd run typecheck`, then `npm.cmd run dev`.

Role routes:
CUSTOMER /customer
ADMIN /admin
SUPER_ADMIN /super-admin
SUPPORT_AGENT /support
BILLING_STAFF /billing
HOSTING_OPERATOR /operations

No database migration is required; Phase 2.3 already defines the role enum.
