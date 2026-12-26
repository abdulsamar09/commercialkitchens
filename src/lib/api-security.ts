import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { NextResponse } from 'next/server';

const adminRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'local';
}

export function checkAdminRateLimit(
  req: Request,
  keyId = 'anonymous',
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; response?: NextResponse } {
  const ip = getClientIp(req);
  const bucketKey = `${keyId}:${ip}`;
  const now = Date.now();
  const entry = adminRateBuckets.get(bucketKey);

  if (!entry || now > entry.resetAt) {
    adminRateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: 'Rate limit exceeded. Please retry later.',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfterSeconds: retryAfterSec,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfterSec) },
        }
      ),
    };
  }

  entry.count += 1;
  return { allowed: true };
}

export interface AuditLogEntry {
  timestamp: string;
  action: string;
  resource: string;
  resourceId: string;
  keyId: string;
  ip: string;
  status: number;
  details?: Record<string, unknown>;
}

export async function recordAuditEvent(
  req: Request,
  event: Omit<AuditLogEntry, 'timestamp' | 'ip'>
): Promise<void> {
  const record: AuditLogEntry = {
    timestamp: new Date().toISOString(),
    ip: getClientIp(req),
    ...event,
  };
  const line = JSON.stringify(record) + '\n';

  for (const dir of [path.join(process.cwd(), 'data'), path.join(os.tmpdir(), 'ck-data')]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.appendFile(path.join(dir, 'audit-log.jsonl'), line, 'utf8');
      return;
    } catch {
      // Try next writable directory
    }
  }
}

export async function getAuditLogs(limit = 100): Promise<AuditLogEntry[]> {
  for (const dir of [path.join(process.cwd(), 'data'), path.join(os.tmpdir(), 'ck-data')]) {
    try {
      const raw = await fs.readFile(path.join(dir, 'audit-log.jsonl'), 'utf8');
      const lines = raw
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => JSON.parse(l) as AuditLogEntry);
      return lines.slice(-Math.min(Math.max(1, limit), 500)).reverse();
    } catch {
      // Try next directory
    }
  }
  return [];
}
