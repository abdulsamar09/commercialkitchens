'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { GOOGLE_REVIEWS_PROFILE } from '@/data/reviews';
import type { CategoryMeta, ManufacturerMeta } from '@/types/catalog';

interface FooterProps {
  categories: CategoryMeta[];
  manufacturers: ManufacturerMeta[];
}

const FEATURED_FOOTER_BRAND_SLUGS = [
  'unox',
  'bunn',
  'cma-dishmachines',
  'omcan',
  'trento',
  'nilfisk',
  'valoriani',
];

export function Footer({ categories, manufacturers }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Could not subscribe.');
        return;
      }
      setStatus('success');
      setFeedback(data.message || 'Subscribed.');
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again.');
    }
  };

  const featuredBrands = FEATURED_FOOTER_BRAND_SLUGS.map((slug) =>
    manufacturers.find((m) => m.slug === slug)
  ).filter((m): m is ManufacturerMeta => Boolean(m));

  const popularCategories = categories.slice(0, 8);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SITE_CONFIG.contact.address
  )}`;

  return (
    <footer className="bg-[#14181F] text-slate-300 border-t border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Band 1: Brand Contact & 3 Navigation Columns */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 border-b border-white/10">
          {/* Col 1: Logo, Contact Info & Dual Action Buttons */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <img
                src={SITE_CONFIG.logoPath}
                alt="Commercial Kitchens Store"
                className="h-11 w-auto object-contain"
              />
            </Link>

            <div>
              <p className="text-xs text-slate-400">Talk to an equipment specialist</p>
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="block text-2xl font-extrabold text-white hover:text-[#E76127] transition-colors mt-0.5 tabular-nums"
              >
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
              <p className="text-xs text-slate-400 mt-1">{SITE_CONFIG.contact.hours}</p>
            </div>

            <ul className="space-y-2 text-xs pt-1">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#6FC030] shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="text-slate-200 hover:text-[#E76127] transition-colors font-medium"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-200 block">{SITE_CONFIG.contact.address}</span>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FF996C] hover:underline font-semibold inline-block mt-0.5"
                  >
                    Get directions
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Commercial Foodservice Equipment &amp; Quote Support</span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href="/request-a-quote"
                className="px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-extrabold uppercase tracking-wider rounded transition-colors"
              >
                Request a Quote
              </Link>
              <Link
                href="/financing"
                className="px-4 py-2.5 border border-white/30 hover:border-[#6FC030] hover:text-[#9CE366] text-white text-xs font-extrabold uppercase tracking-wider rounded transition-colors"
              >
                Financing Inquiry
              </Link>
            </div>
          </div>

          {/* Col 2: Popular Categories */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C] mb-4">
              Popular Categories
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              {popularCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-slate-200 hover:text-[#E76127] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/shop"
                  className="text-[#6FC030] hover:underline font-semibold inline-flex items-center gap-1"
                >
                  Shop ({categories.length} Categories) <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Service */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C] mb-4">
              Customer Service
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link href="/contact" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/financing" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Restaurant Equipment Funding
                </Link>
              </li>
              <li>
                <Link href="/used-equipment" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Used Equipment
                </Link>
              </li>
              <li>
                <Link href="/dishwasher-rental" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Dishwasher Rental Program
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Help Center &amp; FAQ
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Quote Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Company */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C] mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link href="/about" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/locations" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Locations
                </Link>
              </li>
              <li>
                <Link href="/restaurants" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Restaurants
                </Link>
              </li>
              <li>
                <Link href="/brands" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Authorized Brands
                </Link>
              </li>
              <li>
                <Link href="/guides" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  My Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Band 2: Brands We Carry Pills + Email Newsletter */}
        <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-white/10">
          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C]">
              Brands We Carry
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              {featuredBrands.map((brand) => (
                <Link
                  key={brand.slug}
                  href={`/brands/${brand.slug}`}
                  className="px-3.5 py-1.5 rounded-full border border-white/20 bg-white/5 hover:border-[#E76127] hover:bg-[#E76127]/15 text-xs font-semibold text-slate-100 transition-colors"
                >
                  {brand.name}
                </Link>
              ))}
              <Link
                href="/brands"
                className="px-4 py-1.5 rounded-full bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-extrabold inline-flex items-center gap-1 transition-colors"
              >
                All {manufacturers.length} brands <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <h4 className="text-sm font-bold text-white">
              Equipment catalog updates &amp; commercial guides by email
            </h4>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Business email
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Business email"
                className="w-full sm:flex-1 h-11 px-3.5 rounded bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E76127]"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full sm:w-auto h-11 px-5 bg-[#E76127] hover:bg-[#CF4F19] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider rounded transition-colors cursor-pointer shrink-0"
              >
                {status === 'submitting' ? 'Sending...' : 'Subscribe'}
              </button>
            </form>
            {feedback ? (
              <p
                className={`text-xs flex items-center gap-1.5 ${
                  status === 'success' ? 'text-[#6FC030]' : 'text-red-400'
                }`}
              >
                {status === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{feedback}</span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-400">
                Unsubscribe anytime. See our{' '}
                <Link href="/privacy-policy" className="underline hover:text-white">
                  Privacy Policy
                </Link>
                .
              </p>
            )}
          </div>
        </div>

        {/* Band 3: About Commercial Kitchens Store (Clean, no duplicate logo) */}
        <div className="py-6 border-b border-white/10 space-y-1.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C]">
            About Commercial Kitchens Store
          </h4>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
            Commercial Kitchens Store supplies restaurants, bakeries, and foodservice operations with commercial equipment from {manufacturers.length} authorized brands — with custom CAD quotes, up to 5-year financing options, and CPS extended warranty on qualifying products.
          </p>
        </div>

        {/* Band 4: Copyright, Policy Links & Review Badges */}
        <div className="py-6 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-2 text-center lg:text-left">
            <p className="text-slate-300 font-semibold">
              &copy; {SITE_CONFIG.legal.copyrightYear} {SITE_CONFIG.brandName}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1">
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/shipping-policy" className="hover:text-white transition-colors">
                Shipping Policy
              </Link>
              <Link href="/returns-policy" className="hover:text-white transition-colors">
                Returns Policy
              </Link>
              <Link href="/warranty-policy" className="hover:text-white transition-colors">
                Warranty Policy
              </Link>
            </div>
          </div>

          {/* Supplied Footer Badges */}
          <div className="flex items-center justify-center gap-3">
            <a
              href={GOOGLE_REVIEWS_PROFILE.placeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Read or leave a Google Review for ReThink BioClean"
              className="hover:opacity-90 transition-opacity"
            >
              <img
                src="/images/atl-footer-google.avif"
                alt="Google Rating Badge"
                loading="lazy"
                className="h-10 w-auto rounded bg-white p-0.5 object-contain shadow-xs"
              />
            </a>
            <img
              src="/images/atl-footer-trustpilot.avif"
              alt="Trustpilot Rating Badge"
              loading="lazy"
              className="h-10 w-auto rounded bg-white p-0.5 object-contain shadow-xs"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
