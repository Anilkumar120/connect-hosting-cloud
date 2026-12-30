import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';
import { getRequestIp, isSameOriginRequest, jsonError, readJsonObject } from '@/lib/auth/http';
import { checkAuthRateLimit, logAuthRateLimitFailure } from '@/lib/auth/rate-limit';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError('Request origin could not be verified.', 403);
  const body = await readJsonObject(request);
  const token = typeof body?.token === 'string' ? body.token : '';
  if (token.length < 32 || token.length > 100) return jsonError('Verification link is invalid or expired.', 400);

  let rate;
  try {
    rate = await checkAuthRateLimit(getRequestIp(request), `verify:${createHash('sha256').update(token).digest('hex')}`);
  } catch (error) {
    logAuthRateLimitFailure('Email verification', error);
    return jsonError('Authentication is temporarily unavailable.', 503);
  }
  if (!rate.allowed) {
    return jsonError('Too many attempts. Please try again later.', 429, {
      'Retry-After': String(rate.retryAfterSeconds ?? 900),
    });
  }

  try {
    const db = getDb();
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const record = await db.orm.public.EmailVerificationToken
      .where({ tokenHash })
      .include('user')
      .first();

    if (!record || record.consumedAt || record.expiresAt <= new Date() || record.user.status !== 'PENDING') {
      return jsonError('Verification link is invalid or expired.', 400);
    }

    const now = new Date();
    await db.transaction(async (tx) => {
      const consumed = await tx.orm.public.EmailVerificationToken
        .where({ id: record.id, consumedAt: null })
        .where((item) => item.expiresAt.gt(now))
        .updateAndCount({ consumedAt: now });

      if (consumed !== 1) throw new Error('Verification token already consumed.');

      const updatedUser = await tx.orm.public.User.where({ id: record.userId }).updateFirst({
        status: 'ACTIVE',
        emailVerifiedAt: now,
      });
      if (!updatedUser) throw new Error('Verification user no longer exists.');

      await tx.orm.public.AuditLog.create({
        actorId: record.userId,
        action: 'AUTH.EMAIL_VERIFIED',
        targetType: 'User',
        targetId: record.userId,
        outcome: 'SUCCESS',
      });

      await tx.orm.public.EmailVerificationToken
        .where({ userId: record.userId })
        .where((item) => item.id.neq(record.id))
        .deleteAndCount();
    });

    return NextResponse.json(
      { ok: true, message: 'Email verified. You can now sign in.' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return jsonError('Verification could not be completed. The link may have expired or already been used.', 400);
  }
}
