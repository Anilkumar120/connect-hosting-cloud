import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';
import { checkAuthRateLimit } from '@/lib/auth/rate-limit';
import { getRequestIp, isSameOriginRequest, jsonError, normalizeEmail, readJsonObject } from '@/lib/auth/http';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError('Request origin could not be verified.', 403);

  if (process.env.NODE_ENV !== 'development') {
    return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
  }

  const body = await readJsonObject(request);
  if (!body) return jsonError('Invalid request body.', 400);
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (displayName.length < 2 || displayName.length > 120) return jsonError('Enter a name between 2 and 120 characters.', 400);
  if (!email) return jsonError('Enter a valid email address.', 400);
  const passwordLength = [...password].length;
  if (passwordLength < 8 || passwordLength > 12) return jsonError('Use a password between 8 and 12 characters.', 400);

  const ip = getRequestIp(request);
  let rate;
  try {
    rate = await checkAuthRateLimit(ip, email);
  } catch {
    console.error('[CHC] Registration rate-limit check failed. Sensitive details were not logged.');
    return jsonError('Authentication is temporarily unavailable. Please try again.', 503);
  }
  if (!rate.allowed) {
    return jsonError('Too many attempts. Please try again later.', 429, {
      'Retry-After': String(rate.retryAfterSeconds ?? 900),
    });
  }

  try {
    const db = getDb();
    const passwordHash = await hashPassword(password);
    const existing = await db.orm.public.User.where({ email }).select('id', 'status').first();
    let targetUserId: string | null = null;
    const verificationToken = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(verificationToken).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    if (existing?.status === 'PENDING') {
      targetUserId = existing.id;
      await db.transaction(async (tx) => {
        await tx.orm.public.EmailVerificationToken.where({ userId: existing.id }).deleteAndCount();
        await tx.orm.public.EmailVerificationToken.create({
          userId: existing.id,
          tokenHash,
          expiresAt,
        });
      });
    } else if (!existing) {
      targetUserId = await db.transaction(async (tx) => {
        const created = await tx.orm.public.User.create({
          id: randomUUID(),
          email,
          displayName,
          passwordHash,
          role: 'CUSTOMER',
          status: 'PENDING',
        });
        await tx.orm.public.EmailVerificationToken.create({
          userId: created.id,
          tokenHash,
          expiresAt,
        });
        await tx.orm.public.AuditLog.create({
          actorId: created.id,
          action: 'AUTH.REGISTER',
          targetType: 'User',
          targetId: created.id,
          outcome: 'SUCCESS',
        });
        return created.id;
      });
    }

    if (targetUserId) {
      const baseUrl = new URL(process.env.APP_BASE_URL || 'http://localhost:3000').origin;
      console.info(`[CHC DEV EMAIL VERIFICATION] ${baseUrl}/verify-email?token=${verificationToken}`);
    }

    return NextResponse.json(
      { ok: true, message: 'If this address can be registered, use the verification link printed in the development server terminal.' },
      { status: 202, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    console.error('[CHC] Registration request failed. Sensitive details were not logged.');
    return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
  }
}
