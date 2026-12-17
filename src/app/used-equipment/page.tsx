import type { Metadata } from 'next';
import Link from 'next/link';
import { Tag, ArrowRight, FileText, MapPin, CheckCircle2 } from 'lucide-react';
import { getUsedEquipment } from '@/lib/managed-store';
import { formatCAD, SITE_CONFIG } from '@/config/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Used Commercial Kitchen Equipment',
  description:
    'Browse inspected pre-owned and used commercial restaurant equipment from Commercial Kitchens Store in Regina, Saskatchewan. Pricing in CAD.',
};

export default async function UsedEquipmentPage() {
  const allItems = await getUsedEquipment();
  const items = allItems.filter((item) => item.active);

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E76127]/20 border border-[#E76127]/40 text-[#FF996C] text-xs font-bold uppercase tracking-wider mb-3">
            <Tag className="w-3.5 h-3.5" />
            <span>Pre-Owned &amp; Used Inventory (CAD)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Used Commercial Kitchen Equipment
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Pre-owned commercial restaurant equipment clearly separated from our new manufacturer catalog. Inventory is updated directly by our Regina, Saskatchewan team.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider">
              Used Equipment Inventory
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Current Used Equipment Listings Coming Soon
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pre-owned commercial units change frequently and are added directly by our team at{' '}
              <strong className="text-slate-900">{SITE_CONFIG.contact.address}</strong>. Contact us to check current warehouse availability or request a quote on new equipment.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/request-a-quote?topic=used-equipment"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
              >
                <FileText className="w-4 h-4" />
                Inquire About Used Inventory
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#14181F] hover:bg-slate-800 text-white text-xs font-bold rounded-md transition-colors"
              >
                Browse New Equipment <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#E76127] hover:shadow-md transition-all"
              >
                <div className="relative h-48 bg-white border-b border-slate-100 p-4 flex items-center justify-center">
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold uppercase tracking-wider">
                    {item.condition}
                  </span>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-slate-400">
                      Used Equipment Photo Pending
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E76127]">
                    {item.manufacturer} &bull; {item.model}
                  </span>
                  <h2 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3">{item.description}</p>

                  <div className="mt-auto pt-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.location}
                      </span>
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {item.priceCad !== null ? `${formatCAD(item.priceCad)} CAD` : 'Call for Quote'}
                      </span>
                    </div>

                    <Link
                      href={`/request-a-quote?equipment=${encodeURIComponent(
                        `[USED] ${item.manufacturer} ${item.title}`
                      )}&model=${encodeURIComponent(item.model)}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
                    >
                      Request Quote on Used Unit
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#6FC030] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Looking for New Commercial Equipment or Dishwasher Rentals?
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Explore 5,800+ new items from 22 authorized manufacturers or ask about our Dishwasher Rental Program.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/dishwasher-rental"
              className="px-4 py-2 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md"
            >
              Dishwasher Rental Program
            </Link>
            <Link
              href="/shop"
              className="px-4 py-2 bg-[#14181F] hover:bg-slate-800 text-white text-xs font-bold rounded-md"
            >
              Shop New Equipment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
