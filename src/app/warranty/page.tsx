import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, FileText, ArrowRight, Info } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Extended Warranty — Powered by CPS',
  description:
    'Up to 5-Year Extended Warranty on Qualifying Products — Powered by CPS. Learn how to protect your commercial restaurant equipment.',
};

export default function WarrantyPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6FC030]/20 border border-[#6FC030]/40 text-[#9CE366] text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Powered by {SITE_CONFIG.warranty.provider}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">
            {SITE_CONFIG.warranty.headline}
          </h1>
          <p className="text-base sm:text-lg text-[#9CE366] font-semibold mt-2">
            {SITE_CONFIG.warranty.badgeText}
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Commercial Equipment Protection Overview
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {SITE_CONFIG.warranty.badgeText}. Extended protection plans are designed to help commercial foodservice operators plan equipment lifecycle coverage beyond initial manufacturer coverage where eligible.
            </p>
            <div className="p-4 rounded-lg bg-[#FFF3ED] border border-[#F5C5AE] flex items-start gap-2.5 text-xs text-slate-800">
              <Info className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.warranty.eligibilityNote}</span>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                Client-Editable Coverage &amp; Eligibility Details
              </h3>
              <p className="text-xs text-slate-500">
                Replace the placeholder points below with the exact CPS plan schedules, exclusions, and pricing once finalized with your CPS representative.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                  <span>
                    <strong>Qualifying Categories:</strong> [Client-Editable] Commercial cooking, refrigeration, warewashing, and qualifying foodservice machinery.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                  <span>
                    <strong>Coverage Term Options:</strong> Up to 5-Year Extended Warranty on Qualifying Products — Powered by CPS.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-1" />
                  <span>
                    <strong>Claim &amp; Service Terms:</strong> [Client-Editable] Specific parts, labor, deductibles, and service dispatch procedures follow the issued CPS warranty contract.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Add Warranty Info to Your Quote
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            When requesting an equipment quote, check the &ldquo;Include CPS Extended Warranty information&rdquo; option so our team can confirm qualifying terms for your specific model numbers.
          </p>
          <Link
            href="/request-a-quote"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-sm font-bold rounded-md transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Request Quote With Warranty</span>
          </Link>
          <Link
            href="/shop"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md transition-colors"
          >
            <span>Browse Commercial Equipment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
