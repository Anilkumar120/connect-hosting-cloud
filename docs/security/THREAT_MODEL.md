# Initial threat model

## Assets to protect

Customer websites and files; databases; domain/DNS settings; mailboxes; billing records; personal data; API and node-agent credentials; backups; administrator accounts; server control plane.

## Main trust boundaries

1. Public internet -> portals/API.
2. One customer tenant -> another tenant.
3. Customer workload/terminal -> hosting node/host OS.
4. Control plane -> hosting-node agent.
5. Staff/support user -> privileged administration.
6. Application -> database, cache, object storage and external providers.

## Threats and required mitigations

| Threat | Required controls |
|---|---|
| Credential stuffing / account takeover | MFA, rate limits, breached-password checks where available, alerts, secure recovery |
| IDOR / cross-tenant data leakage | Server-side tenant scoping, deny-by-default authorization, negative integration tests |
| SQL injection / XSS / CSRF | Schema validation, parameterized queries, output encoding, CSP, CSRF controls |
| Malicious uploads / archive traversal | Type/signature checks, limits, scanning, safe extraction and storage boundaries |
| Terminal escape / container breakout | Strong isolation, non-root execution, syscall/network/resource restrictions, patching and security testing |
| Compromised node agent | Mutual authentication, signed/expiring jobs, narrow job allowlist, replay protection, revocation |
| SSRF / cloud metadata theft | Destination and DNS/IP validation, egress controls, metadata protections |
| Ransomware / destructive admin action | Immutable offsite backups, least privilege, approval for destructive actions, restore drills |
| Insider misuse | Scoped staff roles, time-bound elevation, immutable audit trails, dual approval for critical actions |
| DDoS / resource exhaustion | Edge filtering/WAF, rate and resource limits, capacity planning and provider-level mitigation |

## Open decisions before production

- Hosting-node isolation technology and threat-tested configuration.
- Data residency, privacy, retention and legal requirements.
- Payment provider and webhook verification design.
- Backup RPO/RTO targets and tested restore procedure.
- Abuse handling, acceptable-use policy and customer verification.
- External security review and penetration test scope.
