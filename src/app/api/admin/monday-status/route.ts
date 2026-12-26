import { NextResponse } from 'next/server';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit } from '@/lib/api-security';
import { getMondayConfig } from '@/config/monday';

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const cfg = getMondayConfig();
  return NextResponse.json({
    apiTokenConfigured: cfg.isConfigured,
    apiUrl: cfg.apiUrl,
    boards: {
      quote: Boolean(cfg.boards.quote.boardId),
      financing: Boolean(cfg.boards.financing.boardId),
      contact: Boolean(cfg.boards.contact.boardId),
    },
    columnMappingsOverrideConfigured: Boolean(process.env.MONDAY_COLUMN_MAPPINGS_JSON?.trim()),
    readyForLiveDelivery:
      cfg.isConfigured &&
      Boolean(cfg.boards.quote.boardId) &&
      Boolean(cfg.boards.financing.boardId) &&
      Boolean(cfg.boards.contact.boardId),
  });
}
