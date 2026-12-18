import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { getCatalogMeta } from '@/lib/catalog';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Commercial Kitchens Store — commercial kitchen equipment for restaurants, hotels, and banquet facilities across 22 authorized manufacturers.',
};

const STATS = [
  { value: '1000+', label: 'Equipment Installed' },
  { value: '300+', label: 'Satisfied Customers' },
  { value: '500+', label: 'Products Delivered' },
];

const WHY_CHOOSE_POINTS = [
  'High-Quality Equipment',
  'Competitive Pricing',
  'Reliable Supply',
  'Professional Support',
];

export default function AboutPage() {
  const meta = getCatalogMeta();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      {/* Page Hero Banner */}
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Who We Are
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            About the Commercial Kitchens Store
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Reliable, durable, and performance-driven commercial kitchen equipment for restaurants, hotels, and banquet facilities.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        {/* Section 1: Image + Story */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:p-10 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
                <img
                  src={encodeURI('/images/about us image.jpg')}
                  alt="Commercial Kitchens Store — Commercial Kitchen Equipment"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                Who We Are
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                About the{' '}
                <span className="underline decoration-[#6FC030] decoration-4 underline-offset-4">
                  Commercial Kitchens Store
                </span>
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                At Commercial Kitchens Store, we specialize in providing high-quality commercial kitchen equipment for restaurants, hotels, and banquet facilities. Our mission is to support food businesses by delivering reliable, durable, and performance-driven solutions that help kitchens operate efficiently every day. From essential cooking appliances to complete kitchen setups, we ensure every product meets professional standards.
              </p>
              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                With strong industry knowledge and a customer-focused approach, we understand the unique needs of modern kitchens. That&apos;s why we offer carefully selected equipment, competitive pricing, and dependable service to help businesses grow with confidence. Whether you&apos;re starting a new venture or upgrading your existing kitchen, Commercial Kitchens Store is your trusted partner in building a powerful and efficient workspace.
              </p>
            </div>
          </div>

          {/* Stats Row */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {STATS.map((stat) => (
              <div key={stat.label} className="py-2">
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Why Choose Commercial Kitchens Store + Catalog Scope */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 shadow-2xs">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
                The People
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Why Choose{' '}
                <span className="underline decoration-[#6FC030] decoration-4 underline-offset-4">
                  Commercial Kitchens Store
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              At Commercial Kitchens Store, we are committed to providing reliable and high-quality kitchen equipment for restaurants, hotels, and banquet facilities. Our goal is to help businesses build efficient and professional kitchens with durable equipment, competitive pricing, and dependable service. With industry knowledge and dedicated customer support, we ensure that our clients receive the right solutions for their commercial kitchen needs.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {WHY_CHOOSE_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 bg-[#F8F9FB] border border-slate-200 rounded-lg px-4 py-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-2xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Headquarters &amp; Catalog Scope
            </h2>

            <ul className="space-y-2.5 text-sm text-slate-700">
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

            <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.contact.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E76127] shrink-0" />
                <a href={SITE_CONFIG.contact.phoneHref} className="font-semibold text-slate-800 hover:text-[#E76127]">
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#6FC030] shrink-0" />
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="font-semibold text-slate-800 hover:text-[#E76127]">
                  {SITE_CONFIG.contact.email}
                </a>
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md transition-colors"
              >
                Explore Catalog <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center py-2.5 px-4 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-md transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
