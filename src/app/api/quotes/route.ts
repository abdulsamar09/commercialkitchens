import { NextRequest, NextResponse } from 'next/server';
import { quoteSubmissionSchema } from '@/lib/validation';
import { checkRateLimit, forwardLeadToMonday } from '@/lib/monday';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = quoteSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check the highlighted form fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    // Silent spam drop
    return NextResponse.json({
      ok: true,
      submissionId: 'SPAM-DROPPED',
      crmStatus: 'queued_pending_credentials',
      message: 'Thank you. Your inquiry has been received.',
    });
  }

  const itemListText =
    data.items.length > 0
      ? data.items
          .map(
            (it) =>
              `${it.quantity}x ${it.manufacturer} ${it.title} (Model: ${it.model || 'N/A'}, Item #: ${it.itemNumber || it.id})`
          )
          .join('\n')
      : data.equipmentInterested;

  const extraFlags = [
    data.requestFinancingInfo ? 'Requested Financing Info (up to 5 years)' : '',
    data.requestWarrantyInfo ? 'Requested CPS Extended Warranty Info' : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const result = await forwardLeadToMonday({
    type: 'quote',
    fullName: data.fullName,
    businessName: data.businessName,
    email: data.email,
    phone: data.phone,
    equipmentSummary: itemListText || data.equipmentInterested || 'Commercial Equipment Quote',
    modelOrItem: data.modelOrItem || (data.items[0]?.model ?? data.items[0]?.itemNumber ?? ''),
    message: [extraFlags, data.message].filter(Boolean).join('\n\n'),
    sourcePage: data.sourcePage,
    metadata: { items: data.items, quantity: data.quantity },
  });

  return NextResponse.json({ ok: true, ...result }, { status: 201 });
}
