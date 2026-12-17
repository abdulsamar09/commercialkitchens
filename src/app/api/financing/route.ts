import { NextRequest, NextResponse } from 'next/server';
import { financingSubmissionSchema } from '@/lib/validation';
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

  const parsed = financingSubmissionSchema.safeParse(body);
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
    return NextResponse.json({
      ok: true,
      submissionId: 'SPAM-DROPPED',
      crmStatus: 'queued_pending_credentials',
      message: 'Thank you. Your financing inquiry has been received.',
    });
  }

  const result = await forwardLeadToMonday({
    type: 'financing',
    fullName: data.fullName,
    businessName: data.businessName,
    email: data.email,
    phone: data.phone,
    equipmentSummary: data.equipmentInterested,
    modelOrItem: data.modelOrItem,
    budget: data.estimatedBudget || 'Not specified',
    message: [`Preferred Term: ${data.preferredTermYears}`, data.message].filter(Boolean).join('\n\n'),
    sourcePage: data.sourcePage,
  });

  return NextResponse.json({ ok: true, ...result }, { status: 201 });
}
