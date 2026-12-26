'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  Phone,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import type { CategoryMeta, ManufacturerMeta } from '@/types/catalog';

interface FooterProps {
  categories?: CategoryMeta[];
  manufacturers: ManufacturerMeta[];
}

export function Footer({ manufacturers }: FooterProps) {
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

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SITE_CONFIG.contact.address
  )}`;

  return (
    <footer className="bg-[#14181F] text-slate-300 border-t border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Band 1: Contact, Company & Customer Service */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 border-b border-white/10">
          {/* Col 1: Contact */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="inline-block">
              <img
                src={SITE_CONFIG.logoPath}
                alt="Commercial Kitchens Store"
                className="h-11 w-auto object-contain"
              />
            </Link>

            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C] pt-1">
              Contact
            </h4>

            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-200 block font-medium">
                    {SITE_CONFIG.contact.address} (Headquarters)
                  </span>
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
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E76127] shrink-0" />
                <a
                  href={SITE_CONFIG.contact.secondaryPhoneHref}
                  className="text-slate-200 hover:text-[#E76127] transition-colors font-semibold tabular-nums"
                >
                  {SITE_CONFIG.contact.secondaryPhoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E76127] shrink-0" />
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="text-slate-200 hover:text-[#E76127] transition-colors font-semibold tabular-nums"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#6FC030] shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="text-slate-200 hover:text-[#E76127] transition-colors font-medium"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-xs">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{SITE_CONFIG.contact.hours}</span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href="/request-a-quote"
                className="px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-extrabold uppercase tracking-wider rounded transition-colors"
              >
                Get a Quote
              </Link>
              <Link
                href="/financing"
                className="px-4 py-2.5 border border-white/30 hover:border-[#6FC030] hover:text-[#9CE366] text-white text-xs font-extrabold uppercase tracking-wider rounded transition-colors"
              >
                Financing Request
              </Link>
            </div>
          </div>

          {/* Col 2: Company */}
          <div className="lg:col-span-3">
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
                <Link href="/guides" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Service */}
          <div className="lg:col-span-4">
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
                <Link href="/terms-and-conditions" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns-policy" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Returns Policy
                </Link>
              </li>
              <li>
                <Link href="/warranty-policy" className="text-slate-200 hover:text-[#E76127] transition-colors">
                  Warranty Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Band 2: Email Newsletter & About */}
        <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-white/10">
          <div className="lg:col-span-7 space-y-1.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF996C]">
              About Commercial Kitchens Store
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Commercial Kitchens Store supplies restaurants, bakeries, and foodservice operations with commercial equipment from {manufacturers.length} authorized brands — with custom CAD quotes, up to 5-year financing options, and CPS extended warranty on qualifying products.
            </p>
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

        {/* Band 3: Copyright */}
        <div className="py-6 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="text-slate-300 font-semibold text-center lg:text-left">
            &copy; {SITE_CONFIG.legal.copyrightYear} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
