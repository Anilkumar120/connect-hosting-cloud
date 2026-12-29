import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';
import { isSameOriginRequest, jsonError, SESSION_COOKIE } from '@/lib/auth/http';
import { clearSessionCookie, hashSessionToken } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError('Request origin could not be verified.', 403);
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token && token.length <= 100) {
    try {
      const db = getDb();
      const tokenHash = hashSessionToken(token);
      const session = await db.orm.public.Session.where({ tokenHash }).select('userId').first();
      await db.orm.public.Session.where({ tokenHash }).deleteAndCount();
      if (session) {
        await db.orm.public.AuditLog.create({
          actorId: session.userId,
          action: 'AUTH.LOGOUT',
          targetType: 'Session',
          outcome: 'SUCCESS',
        });
      }
    } catch {
      // Always clear the browser cookie, even when the database is temporarily unavailable.
    }
  }

  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  clearSessionCookie(response);
  return response;
}
