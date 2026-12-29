# Phase 2.3.1 — Shared sign-in and separate role access

## Shared login
- One `/login` page for all account types; no role selector.
- The form sends only email and password.
- The backend returns the role stored on the authenticated database account.
- The browser redirects to a fixed local path mapped from that role.

## Role destinations
- CUSTOMER -> `/customer`
- ADMIN -> `/admin`
- SUPER_ADMIN -> `/super-admin`
- SUPPORT_AGENT -> `/support`
- BILLING_STAFF -> `/billing`
- HOSTING_OPERATOR -> `/operations`

## Authorization
Every protected route checks the role server-side using the database-backed session. It does not trust role fields from form data, query parameters, browser state or editable cookies. Unauthenticated users go to `/login`; wrong-role users are redirected to their own workspace.

The root `/` remains a non-sensitive local preview. The protected customer dashboard is `/customer` and reuses the existing dashboard UI. Do not expose customer-specific data on the public preview route.

## Provisioning
- Public registration explicitly creates CUSTOMER accounts only.
- There is no public Super Admin or staff signup.
- A Super Admin account must later be created through a protected one-time server-side bootstrap; no default credentials are included in source or SQL.
- MFA and stronger confirmation must be enabled before privileged production actions.

This phase creates role-based page access only. Each future API and individual customer resource must independently enforce authorization. This is not a production security certification.
