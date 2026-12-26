import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import {
  getUsedEquipment,
  saveUsedEquipment,
  type UsedEquipmentItem,
} from '@/lib/managed-store';

const usedItemSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  title: z.string().min(2).max(200),
  manufacturer: z.string().min(1).max(120),
  model: z.string().min(1).max(120),
  category: z.string().min(1).max(120),
  condition: z.enum(['Used - Good', 'Used - Fair', 'Refurbished', 'Open-Box']).default('Used - Good'),
  priceCad: z.number().nonnegative().nullable().optional(),
  description: z.string().min(5).max(2000),
  size: z.string().max(120).nullable().optional(),
  powerRequirements: z.string().max(120).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  location: z.string().max(200).default('Regina, Saskatchewan'),
  active: z.boolean().default(true),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get('includeInactive') === 'true';

  if (includeInactive) {
    const auth = verifyAdminApiRequest(req);
    if (!auth.authorized) return auth.response!;
    const items = await getUsedEquipment();
    return NextResponse.json({
      currency: 'CAD',
      items,
      total: items.length,
    });
  }

  const items = await getUsedEquipment();
  const activeItems = items.filter((item) => item.active);
  return NextResponse.json({
    currency: 'CAD',
    items: activeItems,
    total: activeItems.length,
  });
}

export async function POST(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const body = await req.json().catch(() => null);
  const parsed = usedItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid used equipment payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const current = await getUsedEquipment();
  const id = parsed.data.id || `used-${Date.now()}`;
  const existing = current.find((i) => i.id === id);

  const record: UsedEquipmentItem = {
    id,
    title: parsed.data.title,
    manufacturer: parsed.data.manufacturer,
    model: parsed.data.model,
    category: parsed.data.category,
    condition: parsed.data.condition,
    priceCad: parsed.data.priceCad ?? null,
    description: parsed.data.description,
    size: parsed.data.size ?? null,
    powerRequirements: parsed.data.powerRequirements ?? null,
    imageUrl: parsed.data.imageUrl ?? null,
    location: parsed.data.location,
    active: parsed.data.active,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const next = [...current.filter((i) => i.id !== id), record];
  await saveUsedEquipment(next);

  await recordAuditEvent(req, {
    action: existing ? 'UPSERT' : 'CREATE',
    resource: 'used_equipment',
    resourceId: id,
    keyId: auth.keyId || 'unknown',
    status: 201,
  });

  return NextResponse.json({ item: record, currency: 'CAD', total: next.length }, { status: 201 });
}

export async function PUT(req: Request) {
  return POST(req);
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

  const current = await getUsedEquipment();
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
