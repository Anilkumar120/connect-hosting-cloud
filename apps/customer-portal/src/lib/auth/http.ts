import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';

export const SESSION_COOKIE = 'chc_session';
export const SESSION_DAYS = 7;
const MAX_BODY_BYTES = 8 * 1024;

export function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ ok: false, message }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...Object.fromEntries(new Headers(headers).entries()) },
  });
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  try {
    const body = new TextDecoder().decode(Buffer.concat(chunks));
    const parsed: unknown = JSON.parse(body);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get('origin');
  const configuredBase = process.env.APP_BASE_URL;
  if (!origin || !configuredBase) return false;
  try {
    return new URL(origin).origin === new URL(configuredBase).origin;
  } catch {
    return false;
  }
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function getRequestIp(request: Request): string {
  // In production, the reverse proxy must strip client-supplied forwarding headers and set these itself.
  const realIp = request.headers.get('x-real-ip');
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const candidate = realIp || forwarded || 'unknown';
  return candidate.slice(0, 80);
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
