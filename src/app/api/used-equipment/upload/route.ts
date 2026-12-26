import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

function hasValidImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (mime === 'image/avif') {
    return buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return false;
}

export async function POST(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId, 30, 60_000);
  if (!rate.allowed) return rate.response!;

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Expected multipart/form-data body.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Form field "file" (image) is required.' }, { status: 400 });
  }

  const ext = ALLOWED_MIME_TO_EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: 'Unsupported image type. Allowed: JPEG, PNG, WebP, AVIF.', code: 'INVALID_MIME' },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Image size must be between 1 byte and 5 MB.', code: 'INVALID_SIZE' },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: 'File contents do not match declared image format.', code: 'INVALID_SIGNATURE' },
      { status: 400 }
    );
  }

  const safeBase = (file.name || 'used-item')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'used-item';
  const fileName = `${safeBase}-${Date.now()}.${ext}`;

  // Use Vercel Blob when configured in production; otherwise save to public/uploads/used-equipment/
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const putRes = await fetch(`https://blob.vercel-storage.com/used-equipment/${fileName}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${blobToken}`,
        'Content-Type': file.type,
        'x-api-version': '7',
      },
      body: buffer,
    });

    if (!putRes.ok) {
      return NextResponse.json(
        { error: 'Failed to upload image to Vercel Blob storage.' },
        { status: 502 }
      );
    }

    const blobData = (await putRes.json()) as { url: string };
    await recordAuditEvent(req, {
      action: 'UPLOAD_IMAGE',
      resource: 'used_equipment_image',
      resourceId: fileName,
      keyId: auth.keyId || 'unknown',
      status: 201,
      details: { storage: 'vercel-blob', url: blobData.url },
    });

    return NextResponse.json({ imageUrl: blobData.url, storage: 'vercel-blob' }, { status: 201 });
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'used-equipment');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), buffer);

  const imageUrl = `/uploads/used-equipment/${fileName}`;
  await recordAuditEvent(req, {
    action: 'UPLOAD_IMAGE',
    resource: 'used_equipment_image',
    resourceId: fileName,
    keyId: auth.keyId || 'unknown',
    status: 201,
    details: { storage: 'local-public', imageUrl },
  });

  return NextResponse.json({ imageUrl, storage: 'local-public' }, { status: 201 });
}
