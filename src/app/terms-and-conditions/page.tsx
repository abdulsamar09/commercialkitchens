import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and Conditions for Commercial Kitchens Store (commercialkitchens.store) commercial equipment inquiries and quotations.',
};

export default function TermsPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-extrabold">Terms and Conditions</h1>
          <p className="text-xs text-slate-400 mt-1">
            Client-Editable Legal Document &bull; {SITE_CONFIG.legal.entityName}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
          <p className="p-3 rounded bg-amber-50 border border-dashed border-amber-300 text-xs text-amber-900">
            <strong>Draft Policy — Awaiting Client Legal Approval:</strong> Update these Terms and Conditions for{' '}
            <strong>Commercial Kitchens Store</strong> (<code>{SITE_CONFIG.domain}</code>) with your verified Saskatchewan / Canadian governing law, CAD pricing, freight, and payment provisions prior to production launch.
          </p>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">1. Quotations, Currency (CAD) &amp; Catalog Information</h2>
            <p>
              Equipment specifications, dimensions, electrical power requirements, and gas BTU ratings displayed on{' '}
              <strong>{SITE_CONFIG.domain}</strong> are sourced from manufacturer and catalog records. Formal pricing (quoted in Canadian Dollars — CAD), lead times, freight charges, and order terms are confirmed exclusively via written quotation from Commercial Kitchens Store.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">2. Financing Inquiries</h2>
            <p>{SITE_CONFIG.financing.disclaimer}</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">3. Extended Warranty</h2>
            <p>
              {SITE_CONFIG.warranty.badgeText}. {SITE_CONFIG.warranty.eligibilityNote}
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">4. Shipping, Delivery &amp; Returns</h2>
            <p>
              [Client-Editable Terms] Freight terms, liftgate delivery, inspection upon arrival, and manufacturer return/restocking rules are governed by the terms stated on your issued commercial invoice or formal quotation.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
