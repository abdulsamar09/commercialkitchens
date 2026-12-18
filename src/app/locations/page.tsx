import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ExternalLink, FileText } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Locations — Regina HQ, Edmonton, Winnipeg & Calgary',
  description:
    'Commercial Kitchens Store locations across Western Canada: Regina, Saskatchewan (Headquarters), Edmonton, Winnipeg, and Calgary.',
};

interface BranchLocation {
  city: string;
  province: string;
  addressLines: string[];
  mapsQuery: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  hours?: string;
}

const BRANCH_LOCATIONS: BranchLocation[] = [
  {
    city: 'Edmonton',
    province: 'Alberta',
    addressLines: ['Edmonton, AB'],
    mapsQuery: 'Edmonton, AB',
    email: SITE_CONFIG.contact.email,
    phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
    phoneHref: SITE_CONFIG.contact.phoneHref,
    hours: 'Monday – Friday: 8:00 AM – 4:00 PM',
  },
  {
    city: 'Winnipeg',
    province: 'Manitoba',
    addressLines: ['5 Penner Rd', 'Winnipeg, MB R5P 0E1'],
    mapsQuery: '5 Penner Rd, Winnipeg, MB R5P 0E1',
    email: SITE_CONFIG.contact.email,
    phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
    phoneHref: SITE_CONFIG.contact.phoneHref,
  },
  {
    city: 'Calgary',
    province: 'Alberta',
    addressLines: ['Unit 135 – 8610 36th Street', 'Calgary, AB'],
    mapsQuery: 'Unit 135 8610 36th Street, Calgary, AB',
    email: SITE_CONFIG.contact.email,
    phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
    phoneHref: SITE_CONFIG.contact.phoneHref,
    hours: 'Monday – Friday: 8:00 AM – 4:00 PM',
  },
];

export default function LocationsPage() {
  const hqMapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SITE_CONFIG.contact.address
  )}`;

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Our Locations
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Commercial Kitchens Store Locations
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Headquartered in Regina, Saskatchewan with locations serving Edmonton, Winnipeg, and Calgary.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Headquarters Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-2xs">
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
              href={hqMapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14181F] hover:bg-[#E76127] text-white text-xs font-bold rounded-md transition-colors"
            >
              Get Directions <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Address</p>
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
                <p className="font-bold text-slate-900">Store Hours</p>
                <p className="text-slate-600 mt-0.5">Monday – Friday: 8:00 AM – 4:00 PM</p>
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

        {/* Regional Locations Grid: Edmonton, Winnipeg, Calgary */}
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
            Regional Locations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BRANCH_LOCATIONS.map((branch) => {
              const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                branch.mapsQuery
              )}`;
              return (
                <article
                  key={branch.city}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#E76127]/50 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#E76127]">
                        {branch.province}
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                        {branch.city}
                      </h3>
                    </div>

                    <ul className="space-y-3 text-sm">
                      <li className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
                        <div className="text-slate-700">
                          {branch.addressLines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 text-[#6FC030] shrink-0" />
                        <a
                          href={`mailto:${branch.email}`}
                          className="text-slate-700 hover:text-[#E76127] font-medium break-all"
                        >
                          {branch.email}
                        </a>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#E76127] shrink-0" />
                        <a
                          href={branch.phoneHref}
                          className="text-slate-900 hover:text-[#E76127] font-semibold"
                        >
                          {branch.phoneDisplay}
                        </a>
                      </li>
                      {branch.hours && (
                        <li className="flex items-start gap-2.5">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-slate-900">Store Hours</p>
                            <p className="text-xs text-slate-600 mt-0.5">{branch.hours}</p>
                          </div>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100">
                    <a
                      href={directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-300 hover:border-[#E76127] hover:text-[#E76127] text-slate-800 text-xs font-bold rounded-md transition-colors"
                    >
                      Directions <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
