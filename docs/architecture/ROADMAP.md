# Delivery roadmap

1. **Phase 1 — Foundation:** project tree, conventions, architecture and security requirements. (This ZIP.)
2. **Phase 2 — Full-stack core:** working frontend shell, API service, PostgreSQL integration, typed configuration, health endpoints and baseline tests.
3. **Phase 3 — Identity:** signup/login, secure sessions, MFA, password recovery, RBAC and tenant model.
4. **Phase 4 — Customer/admin/support portals:** dashboards, staff permissions, ticket workflows and audit views.
5. **Phase 5 — Hosting control panel:** file manager and safe terminal design, initially in a local sandbox/test mode.
6. **Phase 6 — Hosting services:** domain/DNS/SSL/email integrations and WordPress toolkit.
7. **Phase 7 — Billing and provisioning:** orders, invoices, payment-provider integration and idempotent workflows.
8. **Phase 8 — Infrastructure integration:** hardened Linux nodes, server-agent, provisioning, monitoring and backups.
9. **Phase 9 — Production readiness:** threat review, automated security tests, independent penetration test, load tests, restore drills and pilot launch.

Features that need real infrastructure or provider credentials remain clearly marked as unconfigured until tested against those services.
