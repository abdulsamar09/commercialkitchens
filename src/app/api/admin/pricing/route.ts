import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import { getProductPricing, saveProductPricing, type ProductPricingRecord } from '@/lib/managed-store';

const pricingSchema = z.object({
  productId: z.string().min(1).max(120),
  priceCad: z.number().nonnegative(),
  notes: z.string().max(500).optional(),
});

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  const pricing = await getProductPricing();

  if (productId) {
    const match = pricing.find((p) => p.productId === productId) || null;
    if (!match) {
      return NextResponse.json({ error: 'Pricing record not found', code: 'NOT_FOUND' }, { status: 404 });
    }
    return NextResponse.json({ currency: 'CAD', item: match });
  }

  return NextResponse.json({ currency: 'CAD', items: pricing, total: pricing.length });
}

export async function PUT(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const body = await req.json().catch(() => null);
  const parsed = pricingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid pricing payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const record: ProductPricingRecord = {
    productId: parsed.data.productId,
    priceCad: parsed.data.priceCad,
    currency: 'CAD',
    notes: parsed.data.notes,
    updatedAt: new Date().toISOString(),
    updatedByKeyId: auth.keyId,
  };

  const current = await getProductPricing();
  const next = [...current.filter((p) => p.productId !== record.productId), record];
  await saveProductPricing(next);

  await recordAuditEvent(req, {
    action: 'UPSERT_PRICING',
    resource: 'admin_pricing',
    resourceId: record.productId,
    keyId: auth.keyId || 'unknown',
    status: 200,
    details: { priceCad: record.priceCad },
  });

  return NextResponse.json({ currency: 'CAD', item: record, total: next.length });
}

export async function PATCH(req: Request) {
  return PUT(req);
}

export async function DELETE(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  if (!productId) {
    return NextResponse.json({ error: 'Query parameter ?productId= is required' }, { status: 400 });
  }

  const current = await getProductPricing();
  const next = current.filter((p) => p.productId !== productId);
  await saveProductPricing(next);

  await recordAuditEvent(req, {
    action: 'DELETE_PRICING',
    resource: 'admin_pricing',
    resourceId: productId,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ deletedProductId: productId, total: next.length });
}
