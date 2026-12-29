# Phase 2.3 — Authentication foundation

## Account states
- New registrations are created as `PENDING`.
- A one-time, 24-hour email token transitions a pending user to `ACTIVE`.
- Login is rejected unless the account is `ACTIVE`.
- Self-registration always assigns the `CUSTOMER` role. Never accept a role field from the client.

## Passwords and sessions
- Passwords use Node.js `crypto.scrypt` with a per-user random 16-byte salt and fixed cost parameters.
- Session tokens are 256-bit random values; only SHA-256 digests are stored in PostgreSQL.
- Session cookies are HttpOnly, SameSite=Lax, Path=/, and Secure in production.
- Sessions expire after seven days; login prunes expired sessions and limits active sessions to five per user.
- Logout deletes the server-side session and clears the cookie.

## Request protections
- State-changing endpoints require an Origin matching `APP_BASE_URL`, `VERCEL_URL` or `VERCEL_PROJECT_PRODUCTION_URL`. Set `APP_BASE_URL` to the canonical public URL in Vercel for custom domains; Vercel's deployment URLs are also recognized.
- JSON request bodies are capped at 8 KiB.
- Input is validated server-side; API responses do not expose database errors.
- Rate-limit keys are HMAC-SHA-256 values using `AUTH_RATE_LIMIT_SECRET`; raw IP/email values are not used as database keys.
- Trust `X-Forwarded-For` or `X-Real-IP` only when a trusted reverse proxy overwrites them. Configure edge/WAF limits as an additional layer.

## Email verification
In development, a verification URL is written to the terminal running Next.js. In production, verification email is sent through Resend; configure `RESEND_API_KEY`, `AUTH_EMAIL_FROM` with a sender verified by Resend, and an HTTPS `APP_BASE_URL`. Set these in Vercel Environment Variables, not in source control. Only the token digest is stored in the database, and tokens expire after 24 hours. Do not return verification tokens from API responses or activate pending accounts manually in public production environments.

## Production blockers
- Add password reset, MFA, alerting for suspicious logins and a user-facing session revocation screen.
- Enforce session authorization on every customer API and hosting operation; check object ownership on every request.
- Put rate limiting at a trusted edge/WAF and verify proxy header behavior.
- Add CSRF/security review, dependency scanning, penetration tests, backup/restore tests and incident response procedures.
