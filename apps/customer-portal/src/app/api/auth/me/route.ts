import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const current = await getCurrentSession();
    if (!current) return NextResponse.json({ ok: true, authenticated: false }, { headers: { 'Cache-Control': 'no-store' } });
    return NextResponse.json({
      ok: true,
      authenticated: true,
      user: {
        id: current.user.id,
        email: current.user.email,
        displayName: current.user.displayName,
        role: current.user.role,
        emailVerifiedAt: current.user.emailVerifiedAt,
      },
      session: { expiresAt: current.session.expiresAt },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false, authenticated: false, message: 'Authentication service is unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
