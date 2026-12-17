import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Returns Policy',
  description:
    'Draft Returns Policy for Commercial Kitchens Store (commercialkitchens.store) — commercial equipment return authorizations and restocking guidelines.',
};

export default function ReturnsPolicyPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-extrabold">Returns Policy</h1>
          <p className="text-xs text-slate-400 mt-1">
            Draft Legal Document — Awaiting Client Approval &bull; {SITE_CONFIG.brandName}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
          <p className="p-3 rounded bg-amber-50 border border-dashed border-amber-300 text-xs text-amber-900">
            <strong>Draft Policy — Awaiting Client Approval:</strong> This Returns Policy page is structured for{' '}
            <strong>{SITE_CONFIG.brandName}</strong> (<code>{SITE_CONFIG.domain}</code>). Please confirm your exact return window, RMA procedure, manufacturer restocking fees, and non-returnable special-order item rules before launch.
          </p>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">1. Return Authorization (RMA)</h2>
            <p>
              [Client-Editable Section] All commercial equipment returns require prior written authorization from Commercial Kitchens Store. Unapproved returns sent directly to a warehouse or manufacturer may be refused.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">2. Condition &amp; Restocking Terms</h2>
            <p>
              [Client-Editable Section] Eligible items must generally be unused, uninstalled, and in original manufacturer packaging. Applicable manufacturer restocking fees and return freight responsibilities are confirmed during RMA review.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">3. Special Orders &amp; Used Equipment</h2>
            <p>
              [Client-Editable Section] Custom-built, special-order, and pre-owned/used commercial equipment may be subject to specific non-returnable or as-is terms stated on your written invoice or quotation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">4. Return Inquiries</h2>
            <p>
              To request return assistance, contact{' '}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="font-semibold text-[#E76127] hover:underline">
                {SITE_CONFIG.contact.email}
              </a>{' '}
              or call <span className="font-semibold">{SITE_CONFIG.contact.phoneDisplay}</span> with your invoice and item/model numbers.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/shipping-policy" className="text-[#E76127] hover:underline">Shipping Policy →</Link>
            <Link href="/warranty-policy" className="text-[#E76127] hover:underline">Warranty Policy →</Link>
            <Link href="/terms-and-conditions" className="text-[#E76127] hover:underline">Terms &amp; Conditions →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
