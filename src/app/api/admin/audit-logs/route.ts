import { NextResponse } from 'next/server';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, getAuditLogs } from '@/lib/api-security';

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get('limit') || '100') || 100;
  const logs = await getAuditLogs(limit);

  return NextResponse.json({ items: logs, total: logs.length });
}
