import type { Metadata } from 'next';
import Link from 'next/link';
import { Landmark, CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { FinancingRequestForm } from '@/components/forms/FinancingRequestForm';

export const metadata: Metadata = {
  title: 'Commercial Equipment Financing',
  description:
    'Request commercial restaurant equipment financing with available options of up to 5 years on qualifying equipment, subject to provider approval and terms.',
};

interface FinancingPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function FinancingPage({ searchParams }: FinancingPageProps) {
  const sp = await searchParams;
  const equipment = typeof sp.equipment === 'string' ? sp.equipment : '';
  const model = typeof sp.model === 'string' ? sp.model : '';

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E76127]/20 border border-[#E76127]/40 text-[#FF996C] text-xs font-bold uppercase tracking-wider mb-3">
            <Landmark className="w-3.5 h-3.5" />
            <span>Commercial Equipment Financing</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">
            {SITE_CONFIG.financing.headline}
          </h1>
          <p className="text-base text-slate-300 mt-3 max-w-2xl">
            {SITE_CONFIG.financing.subheadline}
          </p>
          <p className="text-xs text-slate-400 mt-2 max-w-2xl">
            {SITE_CONFIG.financing.disclaimer}
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <h2 className="text-xl font-extrabold text-slate-900 mb-1">
            Submit a Financing Request
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Complete the form below to request financing options for your qualifying equipment order. Submitting this form initiates an inquiry and does not guarantee financing approval.
          </p>
          <FinancingRequestForm prefillEquipment={equipment} prefillModelOrItem={model} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              How Commercial Equipment Financing Works
            </h2>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                <span>Select the commercial equipment and models required for your kitchen project.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                <span>Submit your financing inquiry with estimated equipment budget and preferred term (up to 5 years).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                <span>Our sales team coordinates your equipment quote with commercial financing options for review.</span>
              </li>
            </ul>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.financing.disclaimer}</span>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E76127] hover:underline"
            >
              Browse Qualifying Equipment <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
