import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import {
  getProductOverrides,
  saveProductOverrides,
  type ProductOverrideRecord,
} from '@/lib/managed-store';

const productMutationSchema = z.object({
  id: z.string().min(1).max(120),
  title: z.string().min(2).max(240).optional(),
  manufacturer: z.string().min(1).max(120).optional(),
  model: z.string().max(120).optional(),
  category: z.string().max(120).optional(),
  subcategory: z.string().max(120).optional(),
  priceCad: z.number().nonnegative().nullable().optional(),
  description: z.string().max(4000).optional(),
  imageUrl: z.string().max(500).nullable().optional(),
});

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;

  const overrides = await getProductOverrides();
  return NextResponse.json({ currency: 'CAD', overrides, total: overrides.length });
}

export async function POST(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;

  const body = await req.json().catch(() => null);
  const parsed = productMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const current = await getProductOverrides();
  const record: ProductOverrideRecord = {
    ...parsed.data,
    action: 'upsert',
    updatedAt: new Date().toISOString(),
  };
  const next = [...current.filter((r) => r.id !== record.id), record];
  await saveProductOverrides(next);

  return NextResponse.json({ override: record, currency: 'CAD', total: next.length }, { status: 201 });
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

  const current = await getProductOverrides();
  const record: ProductOverrideRecord = {
    id,
    action: 'delete',
    updatedAt: new Date().toISOString(),
  };
  const next = [...current.filter((r) => r.id !== id), record];
  await saveProductOverrides(next);

  return NextResponse.json({ deletedId: id, total: next.length });
}
