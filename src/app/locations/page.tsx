import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ExternalLink, FileText } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Locations — Regina, Saskatchewan Headquarters',
  description:
    'Commercial Kitchens Store headquarters in Regina, Saskatchewan (617 Henderson Drive, S4N 5X1). Contact our team for commercial restaurant equipment quotes.',
};

export default function LocationsPage() {
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SITE_CONFIG.contact.address
  )}`;

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Our Location
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Commercial Kitchens Store Locations
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Headquartered in Regina, Saskatchewan, serving restaurants, bakeries, cafes, and commercial kitchens with authorized foodservice equipment.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF3ED] text-[#E76127] text-[11px] font-bold uppercase tracking-wider">
                Headquarters
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1.5">
                Regina, Saskatchewan
              </h2>
            </div>
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14181F] hover:bg-[#E76127] text-white text-xs font-bold rounded-md transition-colors"
            >
              Get Directions <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Headquarters Address</p>
                <p className="text-slate-600 mt-0.5">{SITE_CONFIG.contact.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Phone</p>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="text-slate-700 hover:text-[#E76127] font-semibold mt-0.5 block"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#6FC030] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Email</p>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="text-slate-700 hover:text-[#E76127] font-semibold mt-0.5 block"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Business Hours</p>
                <p className="text-slate-600 mt-0.5">{SITE_CONFIG.contact.hours}</p>
              </div>
            </li>
          </ul>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
            >
              <FileText className="w-4 h-4" />
              Request an Equipment Quote
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md transition-colors"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
