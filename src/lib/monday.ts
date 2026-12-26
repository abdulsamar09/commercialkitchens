import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { getMondayConfig, type LeadSubmissionType } from '@/config/monday';
import { getLeads, saveLeads, type LeadRecord } from '@/lib/managed-store';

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

async function upsertLeadRecord(record: LeadRecord): Promise<void> {
  try {
    const existing = await getLeads();
    const next = [record, ...existing.filter((l) => l.submissionId !== record.submissionId)];
    await saveLeads(next);
  } catch {
    // Do not fail customer submission if secondary lead store write errors
  }
}

async function sendToMondayBoard(
  payload: LeadSubmissionPayload,
  submittedAt: string
): Promise<{ ok: true; mondayItemId: string } | { ok: false; crmStatus: 'queued_pending_credentials' | 'queued_after_error'; error?: string }> {
  const config = getMondayConfig();
  const board = config.boards[payload.type];

  if (!config.isConfigured || !board.boardId) {
    return { ok: false, crmStatus: 'queued_pending_credentials' };
  }

  const itemName = `${payload.type.toUpperCase()} — ${payload.businessName || payload.fullName}`;
  const columnValues: Record<string, unknown> = {
    [board.columns.fullName]: payload.fullName,
    [board.columns.businessName]: payload.businessName || '',
    [board.columns.email]: { email: payload.email, text: payload.email },
    [board.columns.phone]: { phone: payload.phone || '', countryShortName: 'CA' },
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

    return { ok: true, mondayItemId: String(data.data.create_item.id) };
  } catch (err) {
    return {
      ok: false,
      crmStatus: 'queued_after_error',
      error: err instanceof Error ? err.message : 'Unknown CRM error',
    };
  }
}

export async function forwardLeadToMonday(payload: LeadSubmissionPayload): Promise<LeadForwardResult> {
  const submissionId = `SUB-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const submittedAt = new Date().toISOString();

  const sendResult = await sendToMondayBoard(payload, submittedAt);

  const leadRecord: LeadRecord = {
    submissionId,
    submittedAt,
    type: payload.type,
    fullName: payload.fullName,
    businessName: payload.businessName,
    email: payload.email,
    phone: payload.phone,
    equipmentSummary: payload.equipmentSummary,
    modelOrItem: payload.modelOrItem,
    budget: payload.budget,
    message: payload.message,
    sourcePage: payload.sourcePage,
    crmStatus: sendResult.ok ? 'synced_monday' : sendResult.crmStatus,
    mondayItemId: sendResult.ok ? sendResult.mondayItemId : undefined,
    error: !sendResult.ok ? sendResult.error : undefined,
    status: 'new',
    updatedAt: submittedAt,
  };

  // Persist every lead (both live-synced and queued) so the Admin Dashboard tracks all inquiries
  await upsertLeadRecord(leadRecord);

  if (!sendResult.ok) {
    await persistFallbackSubmission({
      submissionId,
      submittedAt,
      ...payload,
      crmStatus: sendResult.crmStatus,
      ...(sendResult.error ? { error: sendResult.error } : {}),
    });

    return {
      submissionId,
      crmStatus: sendResult.crmStatus,
      message:
        sendResult.crmStatus === 'queued_pending_credentials'
          ? 'Your request has been recorded safely. Live Monday.com CRM syncing will activate once API credentials and board IDs are configured.'
          : 'Your inquiry was received and safely queued for our sales team.',
    };
  }

  return {
    submissionId,
    crmStatus: 'synced_monday',
    mondayItemId: sendResult.mondayItemId,
    message: 'Your inquiry has been submitted to our sales team.',
  };
}

export async function retryLeadToMonday(lead: LeadRecord): Promise<LeadRecord> {
  const sendResult = await sendToMondayBoard(
    {
      type: lead.type,
      fullName: lead.fullName,
      businessName: lead.businessName,
      email: lead.email,
      phone: lead.phone,
      equipmentSummary: lead.equipmentSummary,
      modelOrItem: lead.modelOrItem,
      budget: lead.budget,
      message: lead.message,
      sourcePage: lead.sourcePage,
    },
    lead.submittedAt
  );

  const updated: LeadRecord = {
    ...lead,
    crmStatus: sendResult.ok ? 'synced_monday' : sendResult.crmStatus,
    mondayItemId: sendResult.ok ? sendResult.mondayItemId : lead.mondayItemId,
    error: sendResult.ok ? undefined : sendResult.error,
    updatedAt: new Date().toISOString(),
  };

  await upsertLeadRecord(updated);
  return updated;
}
