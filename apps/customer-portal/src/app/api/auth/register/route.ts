import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getDb } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';
import { checkAuthRateLimit } from '@/lib/auth/rate-limit';
import { getRequestIp, isSameOriginRequest, jsonError, normalizeEmail, readJsonObject } from '@/lib/auth/http';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError('Request origin could not be verified.', 403);

  const isDevelopment = process.env.NODE_ENV === 'development';
  const appBaseUrl = process.env.APP_BASE_URL?.trim() || (isDevelopment ? 'http://localhost:3000' : '');
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const emailFrom = process.env.AUTH_EMAIL_FROM?.trim();
  let verificationUrl: URL;
  try {
    const appUrl = new URL(appBaseUrl);
    if (!isDevelopment && appUrl.protocol !== 'https:') throw new Error('Production URL must use HTTPS.');
    verificationUrl = new URL('/verify-email', appUrl);
  } catch {
    return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
  }
  if (!isDevelopment && (!resendApiKey || !emailFrom)) {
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
      verificationUrl.searchParams.set('token', verificationToken);
      if (isDevelopment) {
        console.info(`[CHC DEV EMAIL VERIFICATION] ${verificationUrl.toString()}`);
      } else {
        if (!resendApiKey || !emailFrom) {
          return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
        }
        const resend = new Resend(resendApiKey);
        const { error } = await resend.emails.send({
          from: emailFrom,
          to: email,
          subject: 'Verify your Connect Hosting Cloud email',
          text: `Verify your email address by opening this link:\n\n${verificationUrl.toString()}\n\nThis link expires in 24 hours. If you did not create an account, you can ignore this email.`,
        });
        if (error) {
          console.error('[CHC] Verification email delivery failed. Resend rejected the message.');
          return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
        }
      }
    }

    return NextResponse.json(
      {
        ok: true,
        message: isDevelopment
          ? 'If this address can be registered, use the verification link printed in the development server terminal.'
          : 'If this address can be registered, check your email for a verification link.',
      },
      { status: 202, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    console.error('[CHC] Registration request failed. Sensitive details were not logged.');
    return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
  }
}
