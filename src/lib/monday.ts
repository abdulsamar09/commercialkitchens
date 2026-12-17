import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { getMondayConfig, type LeadSubmissionType } from '@/config/monday';

export interface LeadSubmissionPayload {
  type: LeadSubmissionType;
  fullName: string;
  businessName?: string;
  email: string;
  phone?: string;
  equipmentSummary?: string;
  modelOrItem?: string;
  budget?: string;
  message?: string;
  sourcePage?: string;
  metadata?: Record<string, unknown>;
}

export interface LeadForwardResult {
  submissionId: string;
  crmStatus: 'synced_monday' | 'queued_pending_credentials' | 'queued_after_error';
  mondayItemId?: string;
  message: string;
}

// Lightweight in-memory rate limiter per IP (resets per server restart)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(ip: string, limit = 15, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function persistFallbackSubmission(record: Record<string, unknown>) {
  const dirs = [path.join(process.cwd(), 'data'), path.join(os.tmpdir(), 'ck-data')];
  for (const dir of dirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
      const filePath = path.join(dir, 'submissions-fallback.jsonl');
      await fs.appendFile(filePath, JSON.stringify(record) + '\n', 'utf8');
      return;
    } catch {
      // Read-only filesystem in serverless environments (e.g., Vercel /var/task); try next fallback
    }
  }
}

export async function forwardLeadToMonday(payload: LeadSubmissionPayload): Promise<LeadForwardResult> {
  const submissionId = `SUB-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const submittedAt = new Date().toISOString();
  const config = getMondayConfig();
  const board = config.boards[payload.type];

  const auditRecord = {
    submissionId,
    submittedAt,
    ...payload,
  };

  // If Monday API token or target Board ID is not yet supplied, store safely locally
  if (!config.isConfigured || !board.boardId) {
    await persistFallbackSubmission({
      ...auditRecord,
      crmStatus: 'queued_pending_credentials',
    });
    return {
      submissionId,
      crmStatus: 'queued_pending_credentials',
      message:
        'Your request has been recorded safely. Live Monday.com CRM syncing will activate once API credentials and board IDs are configured.',
    };
  }

  const itemName = `${payload.type.toUpperCase()} — ${payload.businessName || payload.fullName}`;
  const columnValues: Record<string, unknown> = {
    [board.columns.fullName]: payload.fullName,
    [board.columns.businessName]: payload.businessName || '',
    [board.columns.email]: { email: payload.email, text: payload.email },
    [board.columns.phone]: { phone: payload.phone || '', countryShortName: 'US' },
    [board.columns.inquiryType]: { label: payload.type },
    [board.columns.equipmentSummary]: { text: payload.equipmentSummary || '' },
    [board.columns.modelOrItem]: payload.modelOrItem || '',
    [board.columns.budget]: payload.budget || '',
    [board.columns.message]: { text: payload.message || '' },
    [board.columns.sourcePage]: payload.sourcePage || '',
    [board.columns.submittedAt]: { date: submittedAt.slice(0, 10) },
  };

  const query = `
    mutation CreateLeadItem($boardId: ID!, $itemName: String!, $columnValues: JSON!) {
      create_item(board_id: $boardId, item_name: $itemName, column_values: $columnValues) {
        id
      }
    }
  `;

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: config.apiToken as string,
      },
      body: JSON.stringify({
        query,
        variables: {
          boardId: board.boardId,
          itemName,
          columnValues: JSON.stringify(columnValues),
        },
      }),
    });

    const data = await response.json();
    if (!response.ok || data.errors?.length || !data.data?.create_item?.id) {
      throw new Error(
        data.errors?.[0]?.message || `Monday.com API responded with status ${response.status}`
      );
    }

    return {
      submissionId,
      crmStatus: 'synced_monday',
      mondayItemId: String(data.data.create_item.id),
      message: 'Your inquiry has been submitted to our sales team.',
    };
  } catch (err) {
    // Never lose a customer lead if CRM is temporarily unreachable
    await persistFallbackSubmission({
      ...auditRecord,
      crmStatus: 'queued_after_error',
      error: err instanceof Error ? err.message : 'Unknown CRM error',
    });
    return {
      submissionId,
      crmStatus: 'queued_after_error',
      message:
        'Your inquiry was received and safely queued for our sales team.',
    };
  }
}
