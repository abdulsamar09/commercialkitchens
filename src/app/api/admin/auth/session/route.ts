import { NextResponse } from 'next/server';
import { getAdminSessionFromRequest, isAdminLoginConfigured } from '@/lib/admin-session';

export async function GET(req: Request) {
  const session = getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { authenticated: false, configured: isAdminLoginConfigured() },
      { status: 401 }
    );
  }
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    expiresAt: new Date(session.exp).toISOString(),
  });
}
