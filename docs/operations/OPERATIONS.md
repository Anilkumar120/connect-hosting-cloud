# Operations and release discipline

## Environments

Keep local development, staging and production separate. Each environment must use separate database credentials, secrets, storage buckets and third-party credentials.

## Configuration

Validate required environment variables at process startup. Fail closed when a required production secret or secure setting is missing. Do not silently fall back to insecure defaults.

## Database changes

- Use versioned migrations; review them before deployment.
- Back up before risky migrations.
- Test migrations against representative staging data.
- Avoid destructive schema changes without a documented rollback/recovery plan.

## Deployment

- Protect the main Git branch and require review/status checks.
- Build from a known commit; keep deployment artifacts and release notes.
- Run unit, integration and security tests before release.
- Use staged/canary rollout where feasible and have a rollback procedure.

## Incident handling

Document detection, triage, containment, eradication, recovery and post-incident review. Preserve relevant logs and evidence. Notify affected customers and authorities when applicable under the laws and contracts that apply.

## Backups

Backups are not considered successful until restore tests pass. Define retention, encryption, access control, immutable/offline copies and recovery objectives before accepting production customer data.
