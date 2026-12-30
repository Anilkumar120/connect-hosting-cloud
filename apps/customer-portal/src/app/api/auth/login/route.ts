import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';
import { performDummyPasswordCheck, verifyPassword } from '@/lib/auth/password';
import { checkAuthRateLimit, clearAuthRateLimit, logAuthRateLimitFailure } from '@/lib/auth/rate-limit';
import { getRequestIp, isSameOriginRequest, jsonError, normalizeEmail, readJsonObject } from '@/lib/auth/http';
import { createSession, setSessionCookie } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError('Request origin could not be verified.', 403);
  const body = await readJsonObject(request);
  if (!body) return jsonError('Invalid request body.', 400);
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password || password.length > 128) {
    return jsonError('Email or password is incorrect, or the account is not active.', 401);
  }

  const ip = getRequestIp(request);
  let rate;
  try {
    rate = await checkAuthRateLimit(ip, email);
  } catch (error) {
    logAuthRateLimitFailure('Login', error);
    return jsonError('Authentication is temporarily unavailable. Please try again.', 503);
  }
  if (!rate.allowed) {
    return jsonError('Too many attempts. Please try again later.', 429, {
      'Retry-After': String(rate.retryAfterSeconds ?? 900),
    });
  }

  try {
    const db = getDb();
    const user = await db.orm.public.User.where({ email }).first();
    const passwordOk = user
      ? await verifyPassword(password, user.passwordHash)
      : (await performDummyPasswordCheck(password), false);

    if (!user || !passwordOk || user.status !== 'ACTIVE') {
      await db.orm.public.AuditLog.create({
        action: 'AUTH.LOGIN_FAILED',
        targetType: 'User',
        targetId: user?.id ?? null,
        outcome: 'DENIED',
      }).catch(() => undefined);
      return jsonError('Email or password is incorrect, or the account is not active.', 401);
    }

    await db.orm.public.Session.where((session) => session.expiresAt.lt(new Date())).deleteAndCount();
    const activeSessions = await db.orm.public.Session
      .where({ userId: user.id })
      .orderBy((session) => session.createdAt.asc())
      .select('id')
      .all();

    if (activeSessions.length >= 5) {
      const oldIds = activeSessions.slice(0, activeSessions.length - 4).map((item) => item.id);
      if (oldIds.length) {
        await db.orm.public.Session.where((session) => session.id.in(oldIds)).deleteAndCount();
      }
    }

    const session = await createSession(user.id, request);
    await db.orm.public.AuditLog.create({
      actorId: user.id,
      action: 'AUTH.LOGIN',
      targetType: 'Session',
      outcome: 'SUCCESS',
    });
    await clearAuthRateLimit(rate.key);

    const response = NextResponse.json(
      { ok: true, user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role } },
      { headers: { 'Cache-Control': 'no-store' } },
    );
    setSessionCookie(response, session.responseCookieToken, session.expiresAt);
    return response;
  } catch {
    console.error('[CHC] Login request failed. Sensitive details were not logged.');
    return jsonError('Authentication is temporarily unavailable. Please try again.', 503);
  }
}
