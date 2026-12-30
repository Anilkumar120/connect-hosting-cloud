import { createHmac } from 'node:crypto';
import { getDb } from '@/lib/prisma';

const WINDOW_MS = 15 * 60 * 1000;
const IDENTITY_LIMIT = 8;
const IP_LIMIT = 40;
const BLOCK_MS = 15 * 60 * 1000;

function makeRateKey(scope: string, ip: string, identity: string): string {
  const secret = process.env.AUTH_RATE_LIMIT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith('REPLACE_')) {
    throw new Error('AUTH_RATE_LIMIT_SECRET is not configured.');
  }
  return createHmac('sha256', secret).update(`${scope}\0${ip}\0${identity}`).digest('hex');
}

/** Log machine-readable error identifiers without exposing database URLs or query details. */
export function logAuthRateLimitFailure(operation: string, error: unknown): void {
  const candidate = error && typeof error === 'object'
    ? error as { name?: unknown; code?: unknown }
    : {};
  const errorName = typeof candidate.name === 'string' ? candidate.name : 'UnknownError';
  const errorCode = typeof candidate.code === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(candidate.code)
    ? candidate.code
    : undefined;
  console.error(`[CHC] ${operation} rate-limit check failed.`, { errorName, errorCode });
}

async function consumeKey(key: string, limit: number): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const db = getDb();
  const now = new Date();
  const existing = await db.orm.public.AuthRateLimit.where({ key }).first();

  if (existing?.blockedUntil && existing.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.blockedUntil.getTime() - now.getTime()) / 1000)),
    };
  }

  const expiredWindow = !existing || now.getTime() - existing.windowStartedAt.getTime() >= WINDOW_MS;
  if (expiredWindow) {
    await db.orm.public.AuthRateLimit.upsert({
      create: { key, attempts: 1, windowStartedAt: now, blockedUntil: null, updatedAt: now },
      update: { attempts: 1, windowStartedAt: now, blockedUntil: null, updatedAt: now },
      conflictOn: ['key'],
    });
    return { allowed: true };
  }

  const updated = await db.orm.public.AuthRateLimit.where({ key }).updateFirst((row, { fns }) => ({
    attempts: fns.add(row.attempts, 1),
    updatedAt: now,
  }));

  if (!updated) throw new Error('Rate-limit record disappeared during update.');

  if (updated.attempts >= limit) {
    const blockedUntil = new Date(now.getTime() + BLOCK_MS);
    await db.orm.public.AuthRateLimit.where({ key }).updateFirst({ blockedUntil, updatedAt: now });
    return { allowed: false, retryAfterSeconds: Math.ceil(BLOCK_MS / 1000) };
  }

  return { allowed: true };
}

/** Database-backed IP and IP/identity buckets. Add edge/WAF limits in production. */
export async function checkAuthRateLimit(
  ip: string,
  identity: string,
): Promise<{ allowed: boolean; retryAfterSeconds?: number; key: string }> {
  const ipKey = makeRateKey('ip', ip, 'all-auth');
  const identityKey = makeRateKey('identity', ip, identity);
  const ipResult = await consumeKey(ipKey, IP_LIMIT);
  if (!ipResult.allowed) return { ...ipResult, key: identityKey };
  const identityResult = await consumeKey(identityKey, IDENTITY_LIMIT);
  return { ...identityResult, key: identityKey };
}

export async function clearAuthRateLimit(key: string): Promise<void> {
  await getDb().orm.public.AuthRateLimit.where({ key }).deleteAndCount();
}
