import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_SESSION_COOKIE = 'cks_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface AdminSessionPayload {
  email: string;
  role: 'admin';
  iat: number;
  exp: number;
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(ip: string, limit = 5, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

export function resetLoginRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

function getSessionSecret(): string | null {
  const explicit = process.env.CKS_ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const fallback = process.env.CKS_ADMIN_API_KEY?.trim();
  if (fallback) return crypto.createHash('sha256').update(`cks-session:${fallback}`).digest('hex');
  return null;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminLoginConfigured(): boolean {
  const hasSecret = Boolean(getSessionSecret());
  const hasPassword = Boolean(
    process.env.CKS_ADMIN_PASSWORD?.trim() ||
      process.env.CKS_ADMIN_PASSWORD_HASH?.trim() ||
      process.env.CKS_ADMIN_API_KEY?.trim()
  );
  return hasSecret && hasPassword;
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const configuredEmail = (
    process.env.CKS_ADMIN_EMAIL?.trim() || 'admin@commercialkitchens.store'
  ).toLowerCase();

  if (!timingSafeEqualStr(email.trim().toLowerCase(), configuredEmail)) {
    return false;
  }

  const plainPassword = process.env.CKS_ADMIN_PASSWORD?.trim();
  if (plainPassword) {
    return timingSafeEqualStr(password, plainPassword);
  }

  const hashPassword = process.env.CKS_ADMIN_PASSWORD_HASH?.trim();
  if (hashPassword) {
    const providedHash = crypto.createHash('sha256').update(password).digest('hex');
    return timingSafeEqualStr(providedHash.toLowerCase(), hashPassword.toLowerCase());
  }

  const apiKeyFallback = process.env.CKS_ADMIN_API_KEY?.trim();
  if (apiKeyFallback) {
    return timingSafeEqualStr(password, apiKeyFallback);
  }

  return false;
}

export function signAdminSessionToken(email: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const now = Date.now();
  const payload: AdminSessionPayload = {
    email,
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!timingSafeEqualStr(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as AdminSessionPayload;
    if (!payload || payload.role !== 'admin' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function getAdminSessionFromRequest(req: Request): AdminSessionPayload | null {
  const token = parseCookieValue(req.headers.get('cookie'), ADMIN_SESSION_COOKIE);
  return verifyAdminSessionToken(token);
}

export async function getAdminSessionFromCookies(): Promise<AdminSessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}
