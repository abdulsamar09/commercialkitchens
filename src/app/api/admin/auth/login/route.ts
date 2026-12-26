import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_SESSION_COOKIE,
  checkLoginRateLimit,
  isAdminLoginConfigured,
  resetLoginRateLimit,
  signAdminSessionToken,
  verifyAdminCredentials,
} from '@/lib/admin-session';
import { getClientIp, recordAuditEvent } from '@/lib/api-security';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(256),
});

export async function POST(req: Request) {
  if (!isAdminLoginConfigured()) {
    return NextResponse.json(
      {
        error:
          'Admin login is not configured. Set CKS_ADMIN_API_KEY or CKS_ADMIN_PASSWORD in server environment variables.',
        code: 'ADMIN_AUTH_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (!checkLoginRateLimit(ip)) {
    return NextResponse.json(
      {
        error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
        code: 'LOGIN_RATE_LIMITED',
      },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Valid email and password are required.', code: 'INVALID_INPUT' },
      { status: 400 }
    );
  }

  if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
    await recordAuditEvent(req, {
      action: 'ADMIN_LOGIN_FAILED',
      resource: 'admin_session',
      resourceId: parsed.data.email,
      keyId: 'anonymous',
      status: 401,
    });
    return NextResponse.json(
      { error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' },
      { status: 401 }
    );
  }

  resetLoginRateLimit(ip);
  const token = signAdminSessionToken(parsed.data.email.trim().toLowerCase());
  if (!token) {
    return NextResponse.json(
      { error: 'Failed to create session token.' },
      { status: 500 }
    );
  }

  await recordAuditEvent(req, {
    action: 'ADMIN_LOGIN_SUCCESS',
    resource: 'admin_session',
    resourceId: parsed.data.email.trim().toLowerCase(),
    keyId: `session:${parsed.data.email.trim().toLowerCase()}`,
    status: 200,
  });

  const res = NextResponse.json({
    ok: true,
    email: parsed.data.email.trim().toLowerCase(),
  });

  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 12 * 60 * 60,
  });

  return res;
}
