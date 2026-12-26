import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import { getProductById, queryProducts } from '@/lib/catalog';
import {
  getProductOverrides,
  getProductPricing,
  getStorageBackendInfo,
  saveProductOverrides,
  saveProductPricing,
  type ProductOverrideRecord,
} from '@/lib/managed-store';

const productCreateSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  title: z.string().min(2).max(240),
  manufacturer: z.string().min(1).max(120),
  model: z.string().max(120).optional(),
  category: z.string().min(1).max(120),
  subcategory: z.string().max(120).optional(),
  priceCad: z.number().nonnegative().nullable().optional(),
  description: z.string().max(4000).optional(),
  size: z.string().max(200).nullable().optional(),
  weight: z.string().max(120).nullable().optional(),
  powerRequirements: z.string().max(240).nullable().optional(),
  btu: z.string().max(120).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
});

const productUpsertSchema = productCreateSchema.extend({
  id: z.string().min(1).max(120),
  title: z.string().min(2).max(240).optional(),
  manufacturer: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(120).optional(),
});

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const page = Number(searchParams.get('page') || '1') || 1;
  const pageSize = Math.min(Math.max(1, Number(searchParams.get('pageSize') || '24') || 24), 100);

  const [overrides, pricing] = await Promise.all([getProductOverrides(), getProductPricing()]);
  const pricingMap = new Map(pricing.map((p) => [p.productId, p]));
  const catalogResult = queryProducts({ q, page, pageSize, includeUncategorized: true });

  const items = catalogResult.items.map((item) => ({
    ...item,
    authorizedPricing: pricingMap.get(item.id) || null,
  }));

  return NextResponse.json({
    currency: 'CAD',
    storage: getStorageBackendInfo(),
    totalCatalog: catalogResult.total,
    page: catalogResult.page,
    pageSize: catalogResult.pageSize,
    totalPages: catalogResult.totalPages,
    items,
    overrides,
    overridesTotal: overrides.length,
    pricingTotal: pricing.length,
  });
}

export async function POST(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const body = await req.json().catch(() => null);
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const id = parsed.data.id || `prod-${Date.now()}`;
  const current = await getProductOverrides();

  const record: ProductOverrideRecord = {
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
    action: 'CREATE_OR_UPSERT',
    resource: 'admin_product',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 201,
  });

  return NextResponse.json(
    { override: record, currency: 'CAD', total: next.length },
    { status: 201 }
  );
}

export async function PUT(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const body = await req.json().catch(() => null);
  const parsed = productUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const current = await getProductOverrides();
  const record: ProductOverrideRecord = {
    ...parsed.data,
    action: 'upsert',
    updatedAt: now,
  };
  const next = [...current.filter((r) => r.id !== record.id), record];
  await saveProductOverrides(next);

  await recordAuditEvent(req, {
    action: 'UPSERT',
    resource: 'admin_product',
    resourceId: record.id,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ override: record, currency: 'CAD', total: next.length });
}

export async function DELETE(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Query parameter ?id= is required' }, { status: 400 });
  }

  const existsInCatalog = Boolean(getProductById(id));
  const current = await getProductOverrides();
  const existsInOverrides = current.some((r) => r.id === id && r.action !== 'delete');
  if (!existsInCatalog && !existsInOverrides) {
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
