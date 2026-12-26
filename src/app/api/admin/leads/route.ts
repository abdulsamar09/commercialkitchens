import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminApiRequest } from '@/lib/api-auth';
import { checkAdminRateLimit, recordAuditEvent } from '@/lib/api-security';
import { getLeads, saveLeads } from '@/lib/managed-store';
import { retryLeadToMonday } from '@/lib/monday';

const patchLeadSchema = z.object({
  submissionId: z.string().min(1).max(120),
  status: z.enum(['new', 'contacted', 'archived']).optional(),
  action: z.enum(['retry_monday']).optional(),
});

export async function GET(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const { searchParams } = new URL(req.url);
  const typeFilter = (searchParams.get('type') || '').trim().toLowerCase();
  const statusFilter = (searchParams.get('status') || '').trim().toLowerCase();
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.get('page') || '1') || 1);
  const pageSize = Math.min(Math.max(1, Number(searchParams.get('pageSize') || '20') || 20), 100);

  const allLeads = await getLeads();

  const counts = {
    all: allLeads.length,
    quote: allLeads.filter((l) => l.type === 'quote').length,
    financing: allLeads.filter((l) => l.type === 'financing').length,
    contact: allLeads.filter((l) => l.type === 'contact').length,
  };

  let filtered = allLeads;
  if (typeFilter && ['quote', 'financing', 'contact'].includes(typeFilter)) {
    filtered = filtered.filter((l) => l.type === typeFilter);
  }
  if (statusFilter && ['new', 'contacted', 'archived'].includes(statusFilter)) {
    filtered = filtered.filter((l) => l.status === statusFilter);
  }
  if (q) {
    filtered = filtered.filter((l) =>
      `${l.submissionId} ${l.fullName} ${l.businessName || ''} ${l.email} ${l.phone || ''} ${l.equipmentSummary || ''} ${l.modelOrItem || ''}`
        .toLowerCase()
        .includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return NextResponse.json({
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
    counts,
  });
}

export async function PATCH(req: Request) {
  const auth = verifyAdminApiRequest(req);
  if (!auth.authorized) return auth.response!;
  const rate = checkAdminRateLimit(req, auth.keyId);
  if (!rate.allowed) return rate.response!;

  const body = await req.json().catch(() => null);
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid lead update payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const leads = await getLeads();
  const target = leads.find((l) => l.submissionId === parsed.data.submissionId);
  if (!target) {
    return NextResponse.json({ error: 'Lead not found', code: 'NOT_FOUND' }, { status: 404 });
  }

  let updated = target;
  if (parsed.data.action === 'retry_monday') {
    updated = await retryLeadToMonday(target);
  }

  if (parsed.data.status) {
    updated = {
      ...updated,
      status: parsed.data.status,
      updatedAt: new Date().toISOString(),
    };
    const current = await getLeads();
    await saveLeads([
      updated,
      ...current.filter((l) => l.submissionId !== updated.submissionId),
    ]);
  }

  await recordAuditEvent(req, {
    action: parsed.data.action === 'retry_monday' ? 'RETRY_MONDAY_LEAD' : 'UPDATE_LEAD_STATUS',
    resource: 'admin_lead',
    resourceId: updated.submissionId,
    keyId: auth.keyId || 'unknown',
    status: 200,
    details: { status: updated.status, crmStatus: updated.crmStatus },
  });

  return NextResponse.json({ item: updated });
}
