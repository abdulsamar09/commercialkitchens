import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText, UtensilsCrossed } from 'lucide-react';
import { getCategories } from '@/lib/catalog';
import { getCategoryImage } from '@/config/categoryImages';

export const metadata: Metadata = {
  title: 'Restaurant Equipment Solutions',
  description:
    'Commercial restaurant equipment solutions from Commercial Kitchens Store — cooking, refrigeration, food prep, bakery & pizza, warewashing, and smallwares.',
};

const RESTAURANT_CORE_SLUGS = [
  'cooking-equipment',
  'refrigeration-and-freezing',
  'preparation-equipment',
  'bakery-and-pizza-equipment',
  'dishwashing-and-warewashing',
  'coffee-tea-and-beverage',
  'ice-machines',
  'stainless-steel-work-tables',
];

export default function RestaurantsPage() {
  const allCategories = getCategories();
  const restaurantCategories = RESTAURANT_CORE_SLUGS.map((slug) =>
    allCategories.find((c) => c.slug === slug)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E76127] mb-2">
            <UtensilsCrossed className="w-4 h-4" />
            <span>Commercial Foodservice Solutions</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Commercial Equipment for Restaurants
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Equip your full-service restaurant, quick-service kitchen, cafe, or pizzeria from our verified catalog of 22 authorized commercial manufacturers.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
            >
              Browse Full Catalog <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-white/30 hover:border-[#6FC030] text-white text-xs font-bold rounded-md transition-colors"
            >
              <FileText className="w-4 h-4" />
              Request a Restaurant Quote
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Essential Restaurant Departments
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Select a department below to browse authorized commercial equipment and request project pricing in CAD.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {restaurantCategories.map((cat) => {
            const imgSrc = getCategoryImage(cat.slug, cat.imageUrl);
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-2xs">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      {cat.name}
                    </div>
                  )}
                </div>
                <h3 className="mt-2.5 text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-[#E76127] transition-colors">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {cat.count.toLocaleString()} products
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
