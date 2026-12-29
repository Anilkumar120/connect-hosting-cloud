# Security baseline — mandatory implementation checklist

This document defines requirements; it does not claim that the current Phase 1 scaffold is already protected by implemented controls.

## Identity and access

- Hash passwords using a modern password-hashing algorithm (Argon2id preferred where supported); never encrypt or log plaintext passwords.
- Require MFA for administrators and staff; provide customer MFA and secure recovery flows.
- Use server-side authorization on every protected operation. Deny by default and grant least privilege.
- Separate customer, support, operations and administrator roles. Use scoped permissions and time-limited privileged elevation.
- Secure sessions with HTTPS-only, HttpOnly and appropriate SameSite cookies, rotation after authentication/privilege changes, idle/absolute expiry and revocation.
- Rate-limit login, OTP, password reset, sensitive actions and public API endpoints. Avoid account-enumeration leaks.

## Application and API

- Validate request bodies, query parameters, headers and uploaded metadata with allowlisted schemas.
- Use parameterized database queries/ORM-safe APIs. Never concatenate untrusted SQL.
- Apply context-aware output encoding, a restrictive Content Security Policy, secure headers and CSRF protection where cookie authentication is used.
- Configure CORS with explicit environment-specific origin allowlists; never use wildcard origins with credentials.
- Defend against SSRF: block loopback, link-local, private and metadata IP ranges where appropriate; validate redirects and DNS resolution.
- Verify webhook signatures, timestamps and replay protection.
- Keep dependencies patched; review advisories, generate an SBOM and scan dependencies/build artifacts.
- Return safe error messages to clients; keep detailed diagnostics in access-controlled logs without secrets.

## Files and customer execution

- Enforce tenant-specific filesystem boundaries and quotas.
- Validate file signatures and allowed file types; limit size and decompression ratios; store uploads outside executable web roots until scanned.
- Prevent path traversal, symlink escapes and archive extraction attacks.
- Customer terminal jobs must run without root in a strong per-customer isolation boundary with CPU, memory, disk, process and time limits, network policy and syscall restrictions.
- Never pass user input into a shell command string. Use fixed command definitions and structured arguments; reject unsupported commands.
- Do not expose Docker socket, host filesystem, cloud metadata credentials or server-agent credentials to customer workloads.

## Infrastructure and secrets

- Use TLS for all external and internal control-plane links; use mutual TLS or equivalent strong node identity for future agents.
- Keep secrets in a secrets manager or protected environment configuration, rotate them, and scope credentials per service.
- Encrypt sensitive data at rest and backups; protect encryption keys separately from backup storage.
- Restrict management ports by firewall/VPN/identity-aware access. Do not expose database or Redis ports publicly.
- Harden Linux nodes, disable password-based root SSH where feasible, use key-based access, patch promptly and monitor privileged access.
- Server agents should make outbound authenticated connections; never expose an unauthenticated remote command endpoint.

## Monitoring, response and recovery

- Record security-relevant events: logins, MFA changes, permission changes, billing changes, domain changes, terminal jobs, file operations and admin actions.
- Protect logs from tampering; restrict access and define retention.
- Alert on unusual login attempts, privilege changes, resource spikes, malware findings and node-health failures.
- Maintain an incident-response plan and test it.
- Follow a 3-2-1-1-0 backup approach where feasible: multiple copies, different media, offsite, immutable/offline copy and verified restore tests.

## Release gate

Do not expose a module to real customers until its authentication, authorization, tenant-isolation, input validation, logging, rate limiting, error handling, tests and operational rollback have been reviewed. A security checklist is not a substitute for independent penetration testing before production launch.
