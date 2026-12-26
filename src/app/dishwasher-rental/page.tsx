import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Droplets, FileText, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Dishwasher Rental Program — Regina & Yorkton',
  description:
    'Learn about the Commercial Kitchens Store Dishwasher Rental Program, available in Regina and Yorkton only for restaurants and commercial foodservice operations.',
};

export default function DishwasherRentalPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6FC030] mb-2">
            <Droplets className="w-4 h-4" />
            <span>Warewashing Program</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Dishwasher Rental Program
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Dedicated commercial dishmachine rental options for restaurants, cafes, and foodservice operations. Available in Regina and Yorkton only.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6FC030]/15 border border-[#6FC030]/40 text-[#9CE366] text-xs font-bold">
            <MapPin className="w-3.5 h-3.5" />
            <span>Program Availability: Regina &amp; Yorkton Only</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-extrabold text-slate-900">
            Program Overview
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Commercial Kitchens Store offers a dedicated <strong>Dishwasher Rental Program</strong> for qualifying commercial kitchens, available in <strong>Regina and Yorkton only</strong>. Please note that while general equipment rentals and third-party leasing programs are not offered on other equipment categories, our Dishwasher Rental Program remains available for warewashing operations in these two service areas.
          </p>

          <div className="p-4 rounded-lg border border-[#CBEB8E] bg-[#F0FAE8] text-xs text-slate-800 leading-relaxed flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#2F6C09] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#2F6C09]">Service Area Availability:</strong> The Dishwasher Rental Program is available exclusively through our <strong>Regina</strong> and <strong>Yorkton</strong> locations. It is not offered at Saskatoon, Calgary, Edmonton, or Winnipeg locations.
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600 leading-relaxed">
            <strong>Program Terms:</strong> Specific monthly CAD rates, chemical/service package inclusions, and installation requirements for the Dishwasher Rental Program are confirmed directly by our sales team.
          </div>

          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-0.5" />
              <span>Commercial undercounter, door-type, and conveyor dishmachine options</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-0.5" />
              <span>Authorized warewashing equipment from CMA Dishmachines, Kromo, and Omcan</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-0.5" />
              <span>Available exclusively in Regina and Yorkton ({SITE_CONFIG.contact.phoneDisplay})</span>
            </li>
          </ul>
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Inquire About Dishwasher Rentals
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Submit a quote request specifying your kitchen volume, water temperature/utility setup, and dishmachine type, or browse our warewashing catalog.
          </p>
          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              href="/request-a-quote?equipment=Dishwasher%20Rental%20Program"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
            >
              <FileText className="w-4 h-4" />
              Request Dishwasher Rental Info
            </Link>
            <Link
              href="/category/dishwashing-and-warewashing"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md transition-colors"
            >
              Browse Dishwashing Catalog <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
