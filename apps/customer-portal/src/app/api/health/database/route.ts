import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const db = getDb();
    await db.query(db.raw.sql`SELECT 1 AS "ok"`.returnsRow({ ok: 'pg/int4@1' }).build());
    return NextResponse.json(
      { status: 'ok', database: 'connected' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    console.error('[CHC] Database health check failed. Sensitive details were not logged.');
    return NextResponse.json(
      { status: 'not_ready', database: 'unavailable', message: 'Database is not configured or not reachable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
