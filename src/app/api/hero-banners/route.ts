import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import {
  getHeroBanners,
  saveHeroBanners,
  type ManagedHeroBanner,
} from '@/lib/managed-store';

const bannerSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  desktopSrc: z.string().min(1).max(500),
  mobileSrc: z.string().min(1).max(500),
  alt: z.string().min(1).max(300),
  href: z.string().min(1).max(300),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get('includeInactive') === 'true';

  if (includeInactive) {
    const auth = verifyAdminApiRequest(req);
    if (!auth.authorized) return auth.response!;
    const banners = await getHeroBanners();
    return NextResponse.json({
      banners,
      total: banners.length,
    });
  }

  const banners = await getHeroBanners();
  const active = banners.filter((b) => b.active);
  return NextResponse.json({
    banners: active,
    total: active.length,
  });
}

export async function POST(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;

  const body = await req.json().catch(() => null);
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid hero banner payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const current = await getHeroBanners();
  const id = parsed.data.id || `banner-${Date.now()}`;
  const record: ManagedHeroBanner = {
    ...parsed.data,
    id,
    updatedAt: new Date().toISOString(),
  };

  const next = [...current.filter((b) => b.id !== id), record];
  await saveHeroBanners(next);

  return NextResponse.json({ banner: record, total: next.length }, { status: 201 });
}

export async function PUT(req: Request) {
  return POST(req);
}

export async function DELETE(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Query parameter ?id= is required' }, { status: 400 });
  }

  const current = await getHeroBanners();
  const next = current.filter((b) => b.id !== id);
  await saveHeroBanners(next);

  return NextResponse.json({ deletedId: id, total: next.length });
}
