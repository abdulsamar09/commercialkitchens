import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCategories, getFeaturedProducts, getManufacturers } from '@/lib/catalog';
import { HOMEPAGE_FEATURED_CATEGORY_ITEMS } from '@/config/site';
import { GUIDES } from '@/data/guides';
import { FAQS } from '@/data/faqs';
import { ProductCard } from '@/components/ProductCard';
import { ShopCategoriesGrid } from '@/components/ShopCategoriesGrid';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HeroSlider } from '@/components/HeroSlider';
import { BrandLogo } from '@/components/BrandLogo';
import { GuidesSection } from '@/components/GuidesSection';
import { SITE_CONFIG } from '@/config/site';

export default function HomePage() {
  const categories = getCategories();
  const categoryMap = new Map(categories.map((c) => [c.slug, c]));
  const featuredCategoryTiles = HOMEPAGE_FEATURED_CATEGORY_ITEMS.map((item) => ({
    label: item.label,
    slug: item.slug,
    imageUrl: categoryMap.get(item.slug)?.imageUrl ?? null,
  }));
  const manufacturers = getManufacturers();
  const featuredProducts = getFeaturedProducts(14);

  return (
    <div>
      {/* Section 1: Hero Banner Slider (Full-width on mobile, boxed container on desktop) */}
      <section className="bg-white py-0 md:py-5 border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-0 md:px-6 lg:px-8">
          <h1 className="sr-only">
            Commercial Kitchens Store — Commercial Restaurant &amp; Foodservice Equipment
          </h1>
          <HeroSlider />
        </div>
      </section>

      {/* Section 2: Featured Category Tiles (Max 8, per Dec 21 Menu Map) */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                Equipment Departments
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Shop by Categories
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore our featured commercial kitchen equipment departments.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline shrink-0"
            >
              View All Equipment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <ShopCategoriesGrid categories={featuredCategoryTiles} />
        </div>
      </section>

      {/* Section 3: Featured Products */}
      <section className="py-14 bg-[#F8F9FB] border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                Catalog Highlights
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Featured Commercial Equipment
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Real catalog equipment from approved manufacturers — add items to your Quote List or view full specs.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline shrink-0"
            >
              Browse Full Catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Authorized Brands (Strictly the 22 Master Sheet Manufacturers) */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                Client-Authorized Portfolio
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Authorized Equipment Brands
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Every brand below is verified from our Master Equipment Catalog ({manufacturers.length} authorized manufacturers).
              </p>
            </div>
            <Link
              href="/brands"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline shrink-0"
            >
              Explore All Brands <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 border-t border-l border-slate-200 bg-white">
            {manufacturers.map((mfg) => (
              <Link
                key={mfg.slug}
                href={`/brands/${mfg.slug}`}
                aria-label={`View ${mfg.name} commercial equipment`}
                className="group flex items-center justify-center h-24 sm:h-28 px-4 py-4 border-r border-b border-slate-200 bg-white hover:bg-slate-50/70 transition-colors"
              >
                <BrandLogo slug={mfg.slug} name={mfg.name} className="h-14 sm:h-16" borderless />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Helpful Guides and Resources (Mobile Slider / Desktop Grid) */}
      <GuidesSection guides={GUIDES} />

      {/* Section 8: FAQ & Direct Sales Contact */}
      <section className="py-14 bg-[#F8F9FB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Answers on requesting commercial quotes, financing inquiries, CPS extended warranty, and policies.
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-2">
              Talk to our team:{' '}
              <a href={SITE_CONFIG.contact.secondaryPhoneHref} className="text-[#E76127] hover:underline tabular-nums">
                {SITE_CONFIG.contact.secondaryPhoneDisplay}
              </a>
              {' '}&bull;{' '}
              <a href={SITE_CONFIG.contact.phoneHref} className="text-[#E76127] hover:underline tabular-nums">
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </p>
          </div>
          <FaqAccordion items={FAQS} />
          <div className="text-center mt-6">
            <Link href="/faq" className="text-sm font-bold text-[#E76127] hover:underline">
              View Full FAQ Page →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
