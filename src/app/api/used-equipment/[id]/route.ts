import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import {
  getUsedEquipment,
  saveUsedEquipment,
  type UsedEquipmentItem,
} from '@/lib/managed-store';

const patchUsedSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  manufacturer: z.string().min(1).max(120).optional(),
  model: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(120).optional(),
  condition: z.enum(['Used - Good', 'Used - Fair', 'Refurbished', 'Open-Box']).optional(),
  priceCad: z.number().nonnegative().nullable().optional(),
  description: z.string().min(5).max(2000).optional(),
  size: z.string().max(120).nullable().optional(),
  powerRequirements: z.string().max(120).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  location: z.string().max(200).optional(),
  active: z.boolean().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;
  const items = await getUsedEquipment();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return NextResponse.json({ error: 'Used equipment item not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  if (!item.active) {
    const auth = verifyAdminApiRequest(req);
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Used equipment item not found', code: 'NOT_FOUND' }, { status: 404 });
    }
  }

  return NextResponse.json({ currency: 'CAD', item });
}

export async function PATCH(req: Request, context: RouteContext) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = patchUsedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid used equipment update payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const current = await getUsedEquipment();
  const existing = current.find((i) => i.id === id);
  if (!existing) {
    return NextResponse.json({ error: 'Used equipment item not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  const updated: UsedEquipmentItem = {
    ...existing,
    ...parsed.data,
    id,
    updatedAt: new Date().toISOString(),
  };

  const next = [...current.filter((i) => i.id !== id), updated];
  await saveUsedEquipment(next);

  await recordAuditEvent(req, {
    action: 'UPDATE',
    resource: 'used_equipment',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ currency: 'CAD', item: updated });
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
  const current = await getUsedEquipment();
  if (!current.some((i) => i.id === id)) {
    return NextResponse.json({ error: 'Used equipment item not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  const next = current.filter((i) => i.id !== id);
  await saveUsedEquipment(next);

  await recordAuditEvent(req, {
    action: 'DELETE',
    resource: 'used_equipment',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 200,
  });

  return NextResponse.json({ deletedId: id, total: next.length });
}
