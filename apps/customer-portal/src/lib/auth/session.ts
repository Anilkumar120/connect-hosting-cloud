import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';
import { SESSION_COOKIE, SESSION_DAYS } from './http';

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(
  userId: string,
  request: Request,
): Promise<{ responseCookieToken: string; expiresAt: Date }> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const forwardedIp = request.headers.get('x-real-ip')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || null;

  await getDb().orm.public.Session.create({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt,
    ipHash: forwardedIp ? createHash('sha256').update(forwardedIp).digest('hex') : null,
    userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
  });

  return { responseCookieToken: token, expiresAt };
}

export function setSessionCookie(response: NextResponse, token: string, expiresAt: Date): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(0),
  });
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const db = getDb();
  const tokenHash = hashSessionToken(token);
  const session = await db.orm.public.Session
    .where({ tokenHash })
    .include('user')
    .first();

  if (!session) return null;
  if (session.expiresAt <= new Date() || session.user.status !== 'ACTIVE') {
    await db.orm.public.Session.where({ id: session.id }).deleteAndCount();
    return null;
  }

  return { session, user: session.user };
}
