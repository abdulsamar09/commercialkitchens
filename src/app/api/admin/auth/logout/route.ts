import { NextResponse } from 'next/server';
import { ADMIN_SESSION_COOKIE, getAdminSessionFromRequest } from '@/lib/admin-session';
import { recordAuditEvent } from '@/lib/api-security';

export async function POST(req: Request) {
  const session = getAdminSessionFromRequest(req);
  if (session) {
    await recordAuditEvent(req, {
      action: 'ADMIN_LOGOUT',
      resource: 'admin_session',
      resourceId: session.email,
      keyId: `session:${session.email}`,
      status: 200,
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
