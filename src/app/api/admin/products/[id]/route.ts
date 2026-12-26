import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import { getProductById } from '@/lib/catalog';
import {
  getProductOverrides,
  getProductPricing,
  saveProductOverrides,
  saveProductPricing,
  type ProductOverrideRecord,
} from '@/lib/managed-store';

const updateSchema = z.object({
  title: z.string().min(2).max(240).optional(),
  manufacturer: z.string().min(1).max(120).optional(),
  model: z.string().max(120).optional(),
  category: z.string().max(120).optional(),
  subcategory: z.string().max(120).optional(),
  priceCad: z.number().nonnegative().nullable().optional(),
  description: z.string().max(4000).optional(),
  size: z.string().max(200).nullable().optional(),
  weight: z.string().max(120).nullable().optional(),
  powerRequirements: z.string().max(240).nullable().optional(),
  btu: z.string().max(120).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { id } = await context.params;
  const baseProduct = getProductById(id) || null;
  const [overrides, pricing] = await Promise.all([getProductOverrides(), getProductPricing()]);
  const override = overrides.find((r) => r.id === id) || null;
  const priceRecord = pricing.find((p) => p.productId === id) || null;

  if (!baseProduct && !override) {
    return NextResponse.json({ error: 'Product not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  return NextResponse.json({
    id,
    catalogProduct: baseProduct,
    override,
    authorizedPricing: priceRecord,
    currency: 'CAD',
  });
}

export async function PATCH(req: Request, context: RouteContext) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product update payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const baseProduct = getProductById(id);
  const current = await getProductOverrides();
  const existing = current.find((r) => r.id === id);

  if (!baseProduct && !existing) {
    return NextResponse.json({ error: 'Product not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  const now = new Date().toISOString();
  const record: ProductOverrideRecord = {
    ...(existing || { id, action: 'upsert' }),
    ...parsed.data,
    id,
    action: 'upsert',
    updatedAt: now,
  };

  const next = [...current.filter((r) => r.id !== id), record];
  await saveProductOverrides(next);

  if (typeof parsed.data.priceCad === 'number') {
    const pricing = await getProductPricing();
    const nextPricing = [
      ...pricing.filter((p) => p.productId !== id),
      {
        productId: id,
        priceCad: parsed.data.priceCad,
        currency: 'CAD' as const,
        updatedAt: now,
        updatedByKeyId: auth.keyId,
      },
    ];
    await saveProductPricing(nextPricing);
  }

  await recordAuditEvent(req, {
    action: 'UPDATE',
    resource: 'admin_product',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ override: record, currency: 'CAD' });
}

export async function PUT(req: Request, context: RouteContext) {
  return PATCH(req, context);
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { id } = await context.params;
  const baseProduct = getProductById(id);
  const current = await getProductOverrides();
  const existing = current.find((r) => r.id === id && r.action !== 'delete');

  if (!baseProduct && !existing) {
    return NextResponse.json({ error: 'Product not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  const record: ProductOverrideRecord = {
    id,
    action: 'delete',
    updatedAt: new Date().toISOString(),
  };
  const next = [...current.filter((r) => r.id !== id), record];
  await saveProductOverrides(next);

  await recordAuditEvent(req, {
    action: 'DELETE',
    resource: 'admin_product',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ deletedId: id, total: next.length });
}
