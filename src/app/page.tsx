import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Layers,
  BookOpen,
} from 'lucide-react';
import { getCategories, getFeaturedProducts, getManufacturers } from '@/lib/catalog';
import { GUIDES } from '@/data/guides';
import { FAQS } from '@/data/faqs';
import { ProductCard } from '@/components/ProductCard';
import { ProductImage } from '@/components/ProductImage';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HeroSlider } from '@/components/HeroSlider';
import { BrandLogo } from '@/components/BrandLogo';
import { GoogleReviewsSection } from '@/components/GoogleReviewsSection';

export default function HomePage() {
  const categories = getCategories();
  const manufacturers = getManufacturers();
  const featuredProducts = getFeaturedProducts().slice(0, 8);

  return (
    <div>
      {/* Section 1: Hero Banner Slider (Full-width on mobile, boxed container on desktop) */}
      <section className="bg-white py-0 md:py-5 border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-0 md:px-6 lg:px-8">
          <h1 className="sr-only">
            Commercial Kitchens — Commercial Restaurant &amp; Foodservice Equipment
          </h1>
          <HeroSlider />
        </div>
      </section>

      {/* Section 2: Shop by Categories (All 17 Approved Master Sheet Categories) */}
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
                Browse all {categories.length} commercial equipment categories from our verified catalog.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline shrink-0"
            >
              View All Equipment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group bg-white border border-slate-200 rounded-lg p-3.5 flex flex-col items-center text-center hover:border-[#E76127] hover:shadow-md transition-all"
              >
                <div className="w-full h-28 bg-[#F8F9FB] rounded-md p-2 flex items-center justify-center mb-3 overflow-hidden">
                  <ProductImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    category={cat.name}
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#E76127] transition-colors line-clamp-2 min-h-[2.25rem] flex items-center">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {cat.count.toLocaleString()} items
                </span>
              </Link>
            ))}
          </div>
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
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

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {manufacturers.map((mfg) => (
              <Link
                key={mfg.slug}
                href={`/brands/${mfg.slug}`}
                className="group bg-white border border-slate-200 rounded-lg p-3 flex flex-col items-center justify-between text-center hover:border-[#E76127] hover:shadow-sm transition-all"
              >
                <BrandLogo slug={mfg.slug} name={mfg.name} className="h-16" />
                <div className="mt-2.5 flex items-center justify-between w-full px-1">
                  <span className="text-xs font-extrabold text-slate-900 group-hover:text-[#E76127] truncate">
                    {mfg.name}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums shrink-0 ml-1">
                    {mfg.count.toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Why Choose Us (Verified Business Benefits Only) */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
              Commercial B2B Sourcing
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Why Foodservice Operators Work With Us
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Built for restaurant owners, bakeries, cafes, and commercial kitchen projects needing accurate specifications and responsive quote turnaround.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <div className="p-4 sm:p-6 rounded-lg border border-slate-200 bg-[#F8F9FB] min-w-0">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#6FC030] mb-2.5 sm:mb-3" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">Authorized Catalog Only</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Every SKU is sourced from our 22 approved commercial manufacturers with preserved model and item numbers.
              </p>
            </div>
            <div className="p-4 sm:p-6 rounded-lg border border-slate-200 bg-[#F8F9FB] min-w-0">
              <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6 text-[#E76127] mb-2.5 sm:mb-3" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">Quote-First Workflow</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Build multi-item equipment quote lists across categories so our team can confirm specs, freight, and project pricing.
              </p>
            </div>
            <div className="p-4 sm:p-6 rounded-lg border border-slate-200 bg-[#F8F9FB] min-w-0">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-[#E76127] mb-2.5 sm:mb-3" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">Published Technical Specs</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Filter and compare equipment by dimensions, weight, electrical requirements, and gas BTU directly from catalog records.
              </p>
            </div>
            <div className="p-4 sm:p-6 rounded-lg border border-slate-200 bg-[#F8F9FB] min-w-0">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#6FC030] mb-2.5 sm:mb-3" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">Financing &amp; CPS Warranty</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Request up to 5-year commercial financing inquiries and CPS extended warranty options on qualifying units.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Verified ReThink BioClean® Google Reviews */}
      <GoogleReviewsSection />

      {/* Section 9: Helpful Guides and Resources */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                Knowledge Center
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Helpful Guides &amp; Resources
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Practical buying guides, kitchen planning checklists, and preventive maintenance resources.
              </p>
            </div>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline shrink-0"
            >
              All Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group bg-[#F8F9FB] border border-slate-200 rounded-lg p-5 flex flex-col justify-between hover:border-[#E76127] hover:bg-white transition-all"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#E76127] mb-2">
                    <span>{guide.category}</span>
                    <span className="text-slate-400 font-normal">{guide.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#E76127] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-[#E76127] mt-4">
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Guide
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: FAQ */}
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
