import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description:
    'Draft Shipping Policy for Commercial Kitchens Store (commercialkitchens.store) — freight delivery, inspection, and commercial shipping procedures.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-extrabold">Shipping Policy</h1>
          <p className="text-xs text-slate-400 mt-1">
            Draft Legal Document — Awaiting Client Approval &bull; {SITE_CONFIG.brandName}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
          <p className="p-3 rounded bg-amber-50 border border-dashed border-amber-300 text-xs text-amber-900">
            <strong>Draft Policy — Awaiting Client Approval:</strong> This Shipping Policy page is structured for{' '}
            <strong>{SITE_CONFIG.brandName}</strong> (<code>{SITE_CONFIG.domain}</code>). Please provide your finalized freight carriers, lead times, liftgate/inside-delivery rules, and local Regina pickup policies before launch.
          </p>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">1. Commercial Freight &amp; Delivery Terms</h2>
            <p>
              Shipping methods, freight charges (in CAD), and estimated lead times vary by equipment weight, dimensions, and manufacturer warehouse location. All shipping charges and delivery options are confirmed on your written quotation prior to order confirmation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">2. Liftgate, Dock &amp; Site Access</h2>
            <p>
              [Client-Editable Section] Specify whether commercial dock access is required, how liftgate or inside delivery is quoted, and any advance appointment requirements for freight deliveries.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">3. Receiving &amp; Freight Inspection</h2>
            <p>
              [Client-Editable Section] Customers should inspect all commercial equipment shipments upon arrival and note any visible packaging or freight damage on the carrier&apos;s delivery receipt before signing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">4. Questions &amp; Coordination</h2>
            <p>
              For shipping quotes or local pickup inquiries from our Regina headquarters ({SITE_CONFIG.contact.address}), contact{' '}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="font-semibold text-[#E76127] hover:underline">
                {SITE_CONFIG.contact.email}
              </a>{' '}
              or call <span className="font-semibold">{SITE_CONFIG.contact.phoneDisplay}</span>.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/returns-policy" className="text-[#E76127] hover:underline">Returns Policy →</Link>
            <Link href="/warranty-policy" className="text-[#E76127] hover:underline">Warranty Policy →</Link>
            <Link href="/terms-and-conditions" className="text-[#E76127] hover:underline">Terms &amp; Conditions →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
