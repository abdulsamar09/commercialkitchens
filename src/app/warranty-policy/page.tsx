import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Warranty Policy',
  description:
    'Warranty Policy for Commercial Kitchens Store — manufacturer warranties and Up to 5-Year Extended Warranty Powered by CPS on qualifying products.',
};

export default function WarrantyPolicyPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-extrabold">Warranty Policy</h1>
          <p className="text-xs text-slate-400 mt-1">
            Draft Legal Document — Awaiting Client Approval &bull; {SITE_CONFIG.brandName}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
          <p className="p-3 rounded bg-amber-50 border border-dashed border-amber-300 text-xs text-amber-900">
            <strong>Draft Policy — Awaiting Client Approval:</strong> This Warranty Policy page is structured for{' '}
            <strong>{SITE_CONFIG.brandName}</strong> (<code>{SITE_CONFIG.domain}</code>). Please confirm manufacturer warranty claim steps and CPS extended protection documentation before launch.
          </p>

          <div className="p-4 rounded-lg bg-[#F0FAE8] border border-[#CBEB8E] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#2F6C09] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-extrabold text-[#2F6C09]">
                {SITE_CONFIG.warranty.badgeText}
              </p>
              <p className="text-xs text-slate-700 mt-1">
                {SITE_CONFIG.warranty.eligibilityNote}
              </p>
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">1. Manufacturer Warranties</h2>
            <p>
              New commercial equipment sold through Commercial Kitchens Store is subject to the respective manufacturer&apos;s published commercial warranty terms. Specific coverage periods, parts/labour terms, and commercial-use conditions vary by manufacturer and model.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">2. Extended Warranty — Powered by CPS</h2>
            <p>
              Qualifying commercial equipment is eligible for up to a 5-year extended warranty powered by{' '}
              <strong>CPS</strong>. Coverage eligibility, terms, and pricing are confirmed on your quotation — we do not guarantee coverage outside official CPS plan terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">3. Warranty Support &amp; Claims</h2>
            <p>
              For warranty eligibility questions or assistance locating manufacturer service contacts, email{' '}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="font-semibold text-[#E76127] hover:underline">
                {SITE_CONFIG.contact.email}
              </a>{' '}
              or call <span className="font-semibold">{SITE_CONFIG.contact.phoneDisplay}</span>.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/warranty" className="text-[#E76127] hover:underline">CPS Extended Warranty Program →</Link>
            <Link href="/shipping-policy" className="text-[#E76127] hover:underline">Shipping Policy →</Link>
            <Link href="/returns-policy" className="text-[#E76127] hover:underline">Returns Policy →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
