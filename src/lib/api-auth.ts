import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

export interface AuthResult {
  authorized: boolean;
  response?: NextResponse;
}

/**
 * Verifies server-side integration API key via `Authorization: Bearer <token>`
 * or `X-API-Key: <token>`. Requires `CKS_ADMIN_API_KEY` in server environment.
 * Never exposes keys to client bundles.
 */
export function verifyAdminApiRequest(req: Request): AuthResult {
  const configuredKey = process.env.CKS_ADMIN_API_KEY?.trim();

  if (!configuredKey) {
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

  const authHeader = req.headers.get('authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const headerKey = (req.headers.get('x-api-key') || '').trim();
  const providedKey = bearerToken || headerKey;

  if (!providedKey) {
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

  const expectedBuf = Buffer.from(configuredKey, 'utf8');
  const providedBuf = Buffer.from(providedKey, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Invalid API credentials.', code: 'FORBIDDEN' },
        { status: 403 }
      ),
    };
  }

  return { authorized: true };
}
