import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ExternalLink, FileText, Droplets } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Locations — Regina HQ, Saskatoon, Yorkton, Calgary, Edmonton & Winnipeg',
  description:
    'Commercial Kitchens Store locations across Western Canada: Regina (Headquarters & Main Showroom), Saskatoon, Yorkton, Calgary, Edmonton, and Winnipeg.',
};

interface LocationRecord {
  city: string;
  province?: string;
  isHeadquarters?: boolean;
  subtitleBadge?: string;
  dishwasherRentalAvailable?: boolean;
  addressLines: string[];
  mapsQuery: string;
  email?: string;
  phoneDisplay: string;
  phoneHref: string;
  hours?: string;
}

const LOCATIONS: LocationRecord[] = [
  {
    city: 'Regina',
    province: 'Saskatchewan',
    isHeadquarters: true,
    subtitleBadge: 'Headquarters & Main Showroom',
    dishwasherRentalAvailable: true,
    addressLines: ['617 Henderson Drive, Regina, SK S4N 5X1'],
    mapsQuery: '617 Henderson Drive, Regina, SK S4N 5X1',
    email: SITE_CONFIG.contact.email,
    phoneDisplay: '1-888-997-4679',
    phoneHref: 'tel:+18889974679',
    hours: 'Mon–Fri 7am–5pm, Sat 9am–4pm',
  },
  {
    city: 'Saskatoon',
    province: 'Saskatchewan',
    addressLines: ['Unit 11 – 830 59th Street E, Saskatoon, SK S7K 5Z6'],
    mapsQuery: 'Unit 11 830 59th Street E, Saskatoon, SK S7K 5Z6',
    email: 'roldan@rethinkbioclean.com',
    phoneDisplay: '1-306-491-8079',
    phoneHref: 'tel:+13064918079',
    hours: 'Mon–Fri 8am–4pm',
  },
  {
    city: 'Yorkton',
    province: 'Saskatchewan',
    dishwasherRentalAvailable: true,
    addressLines: ['224 Smith Street East, Yorkton, SK'],
    mapsQuery: '224 Smith Street East, Yorkton, SK',
    email: 'yorkton@rethinkbioclean.com',
    phoneDisplay: '1-306-783-0400',
    phoneHref: 'tel:+13067830400',
    hours: 'Mon–Fri 8:30am–5pm',
  },
  {
    city: 'Calgary',
    province: 'Alberta',
    addressLines: ['Unit 135 – 8610 36th Street SE, Calgary, AB'],
    mapsQuery: 'Unit 135 8610 36th Street SE, Calgary, AB',
    email: 'info.calgary@rethinkbioclean.com',
    phoneDisplay: '1-403-816-1971',
    phoneHref: 'tel:+14038161971',
    hours: 'Mon–Fri 8am–4pm',
  },
  {
    city: 'Edmonton',
    province: 'Alberta',
    addressLines: [],
    mapsQuery: 'Edmonton, AB',
    email: 'info.edmonton@rethinkbioclean.com',
    phoneDisplay: '1-780-226-9750',
    phoneHref: 'tel:+17802269750',
    hours: 'Mon–Fri 8am–4pm',
  },
  {
    city: 'Winnipeg',
    province: 'Manitoba',
    addressLines: ['5 Penner Rd'],
    mapsQuery: '5 Penner Rd, Winnipeg, MB',
    phoneDisplay: '1-204-346-2143',
    phoneHref: 'tel:+12043462143',
  },
];

export default function LocationsPage() {
  const hq = LOCATIONS[0];
  const branches = LOCATIONS.slice(1);
  const hqMapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    hq.mapsQuery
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
            Headquartered in Regina, Saskatchewan with regional locations in Saskatoon, Yorkton, Calgary, Edmonton, and Winnipeg.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* 1. Regina — Headquarters & Main Showroom */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF3ED] text-[#E76127] text-[11px] font-bold uppercase tracking-wider">
                  {hq.subtitleBadge}
                </span>
                {hq.dishwasherRentalAvailable && (
                  <Link
                    href="/dishwasher-rental"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0FAE8] border border-[#CBEB8E] text-[#2F6C09] text-[11px] font-bold hover:bg-[#E4F6D4] transition-colors"
                  >
                    <Droplets className="w-3 h-3" />
                    Dishwasher Rental Program Available
                  </Link>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {hq.city} — {hq.subtitleBadge}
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
                {hq.addressLines.map((line) => (
                  <p key={line} className="text-slate-600 mt-0.5">
                    {line}
                  </p>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Phone</p>
                <a
                  href={SITE_CONFIG.contact.secondaryPhoneHref}
                  className="text-slate-700 hover:text-[#E76127] font-semibold mt-0.5 block tabular-nums"
                >
                  {SITE_CONFIG.contact.secondaryPhoneDisplay}
                </a>
                <a
                  href={hq.phoneHref}
                  className="text-slate-700 hover:text-[#E76127] font-semibold mt-0.5 block tabular-nums"
                >
                  {hq.phoneDisplay}
                </a>
              </div>
            </li>
            {hq.email && (
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#6FC030] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Email</p>
                  <a
                    href={`mailto:${hq.email}`}
                    className="text-slate-700 hover:text-[#E76127] font-semibold mt-0.5 block break-all"
                  >
                    {hq.email}
                  </a>
                </div>
              </li>
            )}
            {hq.hours && (
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Business Hours</p>
                  <p className="text-slate-600 mt-0.5">{hq.hours}</p>
                </div>
              </li>
            )}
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

        {/* 2–6. Regional Locations: Saskatoon, Yorkton, Calgary, Edmonton, Winnipeg */}
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
            Regional Locations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map((branch) => {
              const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                branch.mapsQuery
              )}`;
              return (
                <article
                  key={branch.city}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#E76127]/50 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 pb-3 space-y-1.5">
                      {branch.province && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#E76127] block">
                          {branch.province}
                        </span>
                      )}
                      <h3 className="text-xl font-extrabold text-slate-900">
                        {branch.city}
                      </h3>
                      {branch.dishwasherRentalAvailable && (
                        <Link
                          href="/dishwasher-rental"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0FAE8] border border-[#CBEB8E] text-[#2F6C09] text-[11px] font-bold hover:bg-[#E4F6D4] transition-colors"
                        >
                          <Droplets className="w-3 h-3" />
                          Dishwasher Rental Program Available
                        </Link>
                      )}
                    </div>

                    <ul className="space-y-3 text-sm">
                      {branch.addressLines.length > 0 && (
                        <li className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
                          <div className="text-slate-700">
                            {branch.addressLines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </div>
                        </li>
                      )}
                      {branch.email && (
                        <li className="flex items-center gap-2.5">
                          <Mail className="w-4 h-4 text-[#6FC030] shrink-0" />
                          <a
                            href={`mailto:${branch.email}`}
                            className="text-slate-700 hover:text-[#E76127] font-medium break-all"
                          >
                            {branch.email}
                          </a>
                        </li>
                      )}
                      <li className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#E76127] shrink-0" />
                        <a
                          href={branch.phoneHref}
                          className="text-slate-900 hover:text-[#E76127] font-semibold tabular-nums"
                        >
                          {branch.phoneDisplay}
                        </a>
                      </li>
                      {branch.hours && (
                        <li className="flex items-start gap-2.5">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-slate-900">Business Hours</p>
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
