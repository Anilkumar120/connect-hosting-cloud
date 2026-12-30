import { NextResponse } from 'next/server';
import { getDb } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET() {
  const databaseConfigured = Boolean(process.env.DATABASE_URL?.trim());
  const rateLimitSecret = process.env.AUTH_RATE_LIMIT_SECRET;
  const rateLimitSecretConfigured = Boolean(
    rateLimitSecret && rateLimitSecret.length >= 32 && !rateLimitSecret.startsWith('REPLACE_'),
  );
  let database: 'connected' | 'unavailable' | 'not_configured' = databaseConfigured
    ? 'unavailable'
    : 'not_configured';
  let rateLimitTable: 'ready' | 'unavailable' | 'not_checked' = 'not_checked';

  try {
    const db = getDb();
    await db.query(db.raw.sql`SELECT 1 AS "ok"`.returnsRow({ ok: 'pg/int4@1' }).build());
    database = 'connected';

    // Auth requests hit this table before they read or write user records.
    await db.orm.public.AuthRateLimit.where({ key: '0'.repeat(64) }).first();
    rateLimitTable = 'ready';
  } catch {
    console.error('[CHC] Database health check failed. Sensitive details were not logged.');
    if (database === 'connected') rateLimitTable = 'unavailable';
  }

  const ready = database === 'connected' && rateLimitTable === 'ready' && rateLimitSecretConfigured;
  return NextResponse.json(
    {
      status: ready ? 'ok' : 'not_ready',
      database,
      authRateLimitSecret: rateLimitSecretConfigured ? 'configured' : 'missing_or_too_short',
      authRateLimitTable: rateLimitTable,
    },
    { status: ready ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
