import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/validation';
import { checkRateLimit } from '@/lib/monday';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, message: 'Subscribed.' });
  }

  const line = JSON.stringify({ email: parsed.data.email, subscribedAt: new Date().toISOString() }) + '\n';
  for (const dir of [path.join(process.cwd(), 'data'), path.join(os.tmpdir(), 'ck-data')]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.appendFile(path.join(dir, 'newsletter-subscribers.jsonl'), line, 'utf8');
      break;
    } catch {
      // Fallback safely on read-only serverless filesystems (e.g. Vercel)
    }
  }

  return NextResponse.json({
    ok: true,
    message: 'Thank you for subscribing. Your email has been recorded for commercial equipment updates.',
  });
}
