import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getManufacturers } from '@/lib/catalog';
import { BrandLogo } from '@/components/BrandLogo';

export const metadata: Metadata = {
  title: 'Authorized Equipment Brands',
  description:
    'Explore all 22 client-authorized commercial restaurant equipment manufacturers in our Master Catalog.',
};

export default function BrandsPage() {
  const manufacturers = getManufacturers();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Authorized Manufacturer Directory
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            All Authorized Equipment Brands ({manufacturers.length})
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
            Only client-authorized commercial equipment manufacturers from our verified Master Catalog are offered on this website.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {manufacturers.map((mfg) => (
            <Link
              key={mfg.slug}
              href={`/brands/${mfg.slug}`}
              className="group bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between hover:border-[#E76127] hover:shadow-md transition-all"
            >
              <div>
                <div className="mb-4">
                  <BrandLogo slug={mfg.slug} name={mfg.name} className="h-28" />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-[#E76127] transition-colors">
                    {mfg.name}
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 tabular-nums">
                    {mfg.count.toLocaleString()} items
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {mfg.categories.length > 0
                    ? `Departments: ${mfg.categories.slice(0, 3).join(', ')}${
                        mfg.categories.length > 3 ? ` +${mfg.categories.length - 3} more` : ''
                      }`
                    : 'Commercial equipment'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E76127] mt-4 pt-3 border-t border-slate-100">
                View {mfg.name} Equipment
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
