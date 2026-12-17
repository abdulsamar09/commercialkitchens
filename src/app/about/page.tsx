import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Building2, ArrowRight } from 'lucide-react';
import { getCatalogMeta } from '@/lib/catalog';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Commercial Kitchens Store in Regina, Saskatchewan — commercial restaurant equipment sourcing across 22 authorized manufacturers and 17 equipment departments.',
};

export default function AboutPage() {
  const meta = getCatalogMeta();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Company Overview
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            About Commercial Kitchens Store
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Commercial restaurant and foodservice equipment sourcing built around verified manufacturer catalogs, project quoting, financing inquiries, and CPS extended protection.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Who We Serve
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Commercial Kitchens Store, headquartered at {SITE_CONFIG.contact.address}, supplies restaurants, bakeries, cafes, pizzerias, catering kitchens, and foodservice facilities with commercial-grade equipment across {meta.categories.length} equipment departments and {meta.manufacturers.length} client-authorized manufacturers.
            </p>
            <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                <Building2 className="w-4 h-4 text-[#E76127]" />
                <span>Company Story &amp; Regina Headquarters Details (Awaiting Client Approval)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                [Client-Editable Section] Insert your approved Commercial Kitchens Store company story, founding year, and Regina / Henderson Drive facility details here. We intentionally avoid inventing company history, awards, statistics, or delivery promises until confirmed by the client.
              </p>
              <p className="text-xs text-slate-700 font-semibold">
                Headquarters: {SITE_CONFIG.contact.address} &bull; {SITE_CONFIG.contact.phoneDisplay} &bull; {SITE_CONFIG.contact.email}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Verified Catalog Scope</h2>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0" />
                <span>{meta.categorizedProducts.toLocaleString()} categorized equipment SKUs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0" />
                <span>{meta.manufacturers.length} authorized commercial manufacturers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0" />
                <span>Up to 5-year commercial financing inquiries</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0" />
                <span>Up to 5-Year Extended Warranty — Powered by CPS</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md"
              >
                Explore Catalog <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center py-2.5 px-4 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
