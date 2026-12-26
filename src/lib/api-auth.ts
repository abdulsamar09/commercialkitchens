import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '@/lib/admin-session';

export interface AuthResult {
  authorized: boolean;
  keyId?: string;
  authMethod?: 'api-key' | 'session';
  response?: NextResponse;
}

interface ConfiguredKeyEntry {
  id: string;
  key: string;
  active: boolean;
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function loadConfiguredKeys(): { keys: ConfiguredKeyEntry[]; revoked: Set<string> } {
  const keys: ConfiguredKeyEntry[] = [];
  const revoked = new Set<string>();

  const revokedRaw = process.env.CKS_REVOKED_API_KEYS?.trim();
  if (revokedRaw) {
    for (const entry of revokedRaw.split(',').map((s) => s.trim()).filter(Boolean)) {
      revoked.add(entry);
    }
  }

  const primary = process.env.CKS_ADMIN_API_KEY?.trim();
  if (primary) {
    keys.push({ id: 'primary', key: primary, active: !revoked.has('primary') && !revoked.has(primary) });
  }

  const extraCsv = process.env.CKS_ADMIN_API_KEYS?.trim();
  if (extraCsv) {
    extraCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((k, idx) => {
        const id = `key-${idx + 1}`;
        keys.push({ id, key: k, active: !revoked.has(id) && !revoked.has(k) });
      });
  }

  const jsonRaw = process.env.CKS_ADMIN_API_KEYS_JSON?.trim();
  if (jsonRaw) {
    try {
      const parsed = JSON.parse(jsonRaw) as Array<{ id?: string; key?: string; active?: boolean }>;
      if (Array.isArray(parsed)) {
        parsed.forEach((entry, idx) => {
          if (entry && typeof entry.key === 'string' && entry.key.trim()) {
            const id = (entry.id || `json-key-${idx + 1}`).trim();
            const k = entry.key.trim();
            const active = entry.active !== false && !revoked.has(id) && !revoked.has(k);
            keys.push({ id, key: k, active });
          }
        });
      }
    } catch {
      // Ignore malformed CKS_ADMIN_API_KEYS_JSON
    }
  }

  return { keys, revoked };
}

function isSameOriginMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const origin = req.headers.get('origin');
  if (!origin) return true; // Same-origin fetch/curl without Origin header
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Verifies server-side integration API key (`Authorization: Bearer <token>` or `X-API-Key`)
 * OR a valid HttpOnly Admin Dashboard session cookie (`cks_admin_session`).
 * Never exposes keys to client bundles.
 */
export function verifyAdminApiRequest(req: Request): AuthResult {
  const authHeader = req.headers.get('authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const headerKey = (req.headers.get('x-api-key') || '').trim();
  const providedKey = bearerToken || headerKey;

  // 1. If API key header is provided, validate via API key path (preserves Rethink/Postman behavior)
  if (providedKey) {
    const { keys, revoked } = loadConfiguredKeys();

    if (keys.length === 0) {
      return {
        authorized: false,
        response: NextResponse.json(
          {
            error:
              'Admin API authentication is not configured. Set CKS_ADMIN_API_KEY in server environment variables.',
            code: 'API_KEY_NOT_CONFIGURED',
          },
          { status: 503 }
        ),
      };
    }

    if (revoked.has(providedKey)) {
      return {
        authorized: false,
        response: NextResponse.json(
          { error: 'API key has been revoked.', code: 'KEY_REVOKED' },
          { status: 403 }
        ),
      };
    }

    for (const entry of keys) {
      if (timingSafeMatch(entry.key, providedKey)) {
        if (!entry.active) {
          return {
            authorized: false,
            response: NextResponse.json(
              { error: 'API key has been revoked or deactivated.', code: 'KEY_REVOKED' },
              { status: 403 }
            ),
          };
        }
        return { authorized: true, keyId: entry.id, authMethod: 'api-key' };
      }
    }

    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Invalid API credentials.', code: 'FORBIDDEN' },
        { status: 403 }
      ),
    };
  }

  // 2. Otherwise check HttpOnly Admin Dashboard session cookie
  const session = getAdminSessionFromRequest(req);
  if (session) {
    if (!isSameOriginMutation(req)) {
      return {
        authorized: false,
        response: NextResponse.json(
          { error: 'Cross-origin mutation blocked.', code: 'CSRF_FORBIDDEN' },
          { status: 403 }
        ),
      };
    }
    return {
      authorized: true,
      keyId: `session:${session.email}`,
      authMethod: 'session',
    };
  }

  // 3. Unauthenticated request
  const { keys } = loadConfiguredKeys();
  if (keys.length === 0 && !process.env.CKS_ADMIN_SESSION_SECRET?.trim()) {
    return {
      authorized: false,
      response: NextResponse.json(
        {
          error:
            'Admin API authentication is not configured. Set CKS_ADMIN_API_KEY in server environment variables.',
          code: 'API_KEY_NOT_CONFIGURED',
        },
        { status: 503 }
      ),
    };
  }

  return {
    authorized: false,
    response: NextResponse.json(
      {
        error: 'Missing API credentials. Provide Authorization: Bearer <key> or X-API-Key header.',
        code: 'UNAUTHORIZED',
      },
      { status: 401 }
    ),
  };
}
