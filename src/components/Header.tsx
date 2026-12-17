'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  User,
  ShoppingCart,
  Phone,
  Mail,
  ChevronDown,
  Menu,
  X,
  FileText,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { SITE_CONFIG, PRIMARY_NAV_ITEMS } from '@/config/site';
import { useQuoteCart } from '@/context/QuoteCartContext';
import type { CategoryMeta, ManufacturerMeta, Product } from '@/types/catalog';

interface HeaderProps {
  categories: CategoryMeta[];
  manufacturers: ManufacturerMeta[];
}

export function Header({ categories, manufacturers }: HeaderProps) {
  const router = useRouter();
  const { totalCount, openDrawer } = useQuoteCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);

  const activeMobileCategory = expandedMobileCat
    ? categories.find((c) => c.slug === expandedMobileCat) ?? null
    : null;

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setExpandedMobileCat(null);
  };

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const closeMegaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&pageSize=6`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.items || []);
          setSearchOpen(true);
        }
      } catch {
        // Ignore transient search fetch errors
      } finally {
        setIsSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/shop');
    }
  };

  const openMegaMenu = (key: string) => {
    if (closeMegaTimer.current) clearTimeout(closeMegaTimer.current);
    setActiveMega(key);
  };

  const scheduleCloseMega = () => {
    if (closeMegaTimer.current) clearTimeout(closeMegaTimer.current);
    closeMegaTimer.current = setTimeout(() => setActiveMega(null), 140);
  };

  const activeCategoryObj = categories.find((c) => c.slug === activeMega);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs">
      {/* Top Announcement Bar (desktop/tablet only) */}
      <div className="hidden md:block bg-[#14181F] text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={SITE_CONFIG.contact.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#E76127] transition-colors font-medium"
              title={SITE_CONFIG.contact.phoneNote}
            >
              <Phone className="w-3.5 h-3.5 text-[#E76127]" />
              <span className="tabular-nums">{SITE_CONFIG.contact.phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#E76127] transition-colors"
              title={SITE_CONFIG.contact.emailNote}
            >
              <Mail className="w-3.5 h-3.5 text-[#6FC030]" />
              <span>{SITE_CONFIG.contact.email}</span>
            </a>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-300 truncate max-w-full">
            {SITE_CONFIG.announcementBar.promoText}
          </p>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Mobile menu button + Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 rounded-lg bg-[#14181F] hover:bg-[#E76127] active:scale-95 text-white flex items-center justify-center shadow-xs transition-all cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="flex items-center shrink-0" aria-label="Commercial Kitchens Store Home">
              <img
                src={SITE_CONFIG.logoPath}
                alt="Commercial Kitchens Store"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Center Product Search Bar */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-2xl relative">
            <form onSubmit={handleSearchSubmit} className="relative flex">
              <label htmlFor="header-product-search" className="sr-only">
                Search commercial equipment by name, model, item number, or manufacturer
              </label>
              <input
                id="header-product-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setSearchOpen(true);
                }}
                placeholder="Search 5,800+ products by equipment name, model #, item #, or brand..."
                className="w-full h-11 pl-4 pr-14 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-l-md focus:outline-none focus:bg-white focus:border-[#E76127] focus:ring-1 focus:ring-[#E76127]"
              />
              <button
                type="submit"
                className="h-11 px-5 bg-[#E76127] hover:bg-[#CF4F19] text-white font-semibold text-sm rounded-r-md inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                aria-label="Search catalog"
              >
                <Search className="w-4 h-4" />
                <span className="hidden lg:inline">Search</span>
              </button>
            </form>

            {/* Instant Search Dropdown */}
            {searchOpen && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{isSearching ? 'Searching catalog...' : `Top matches for "${searchQuery.trim()}"`}</span>
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="text-[#E76127] font-semibold hover:underline cursor-pointer"
                  >
                    View all results
                  </button>
                </div>
                {searchResults.length === 0 && !isSearching ? (
                  <div className="p-4 text-xs text-slate-500">
                    No matching products found. Try searching by manufacturer (e.g., Unox, Bunn, Omcan) or item number.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {searchResults.map((p) => (
                      <li key={p.id}>
                        <Link
                          href={`/product/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-10 h-10 bg-slate-100 rounded p-1 shrink-0 flex items-center justify-center">
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.title}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400">IMG</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">{p.title}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {p.manufacturer}
                              {p.model ? ` • Model: ${p.model}` : ''}
                              {p.itemNumber ? ` • Item #${p.itemNumber}` : ''}
                            </p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#E76127] rounded-md hover:bg-slate-100 transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden xl:inline">My Account</span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#E76127] rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={`Open Quote Cart (${totalCount} items)`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Quote Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-[#E76127] text-white tabular-nums">
                {totalCount}
              </span>
            </button>

            <Link
              href="/request-a-quote"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md shadow-2xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Request a Quote</span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden bg-[#14181F] px-4 py-2.5">
          <form onSubmit={handleSearchSubmit} className="flex">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search equipment, models, or brands..."
              className="w-full h-10 pl-3.5 pr-3 text-sm text-slate-900 bg-white border-0 rounded-l-md focus:outline-none focus:ring-2 focus:ring-[#E76127]"
            />
            <button
              type="submit"
              className="h-10 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white rounded-r-md inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Desktop Primary Navigation & Mega Menu Bar */}
      <nav
        className="hidden lg:block bg-[#14181F] text-white border-b border-slate-800 relative"
        aria-label="Primary Equipment Navigation"
        onMouseLeave={scheduleCloseMega}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-between gap-1 text-[13px] font-medium">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const hasMega =
                'categorySlug' in item || item.label === 'Shop All';
              const megaKey =
                'categorySlug' in item
                  ? item.categorySlug
                  : item.label === 'Shop All'
                    ? 'shop-all'
                    : null;

              return (
                <li
                  key={item.href}
                  onMouseEnter={() => (megaKey ? openMegaMenu(megaKey) : setActiveMega(null))}
                >
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 px-2.5 py-3 whitespace-nowrap transition-colors hover:text-[#E76127] ${activeMega && activeMega === megaKey ? 'text-[#E76127]' : 'text-slate-100'
                      }`}
                  >
                    <span>{item.label}</span>
                    {hasMega && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Mega Menu Dropdown */}
        {activeMega && (
          <div
            onMouseEnter={() => openMegaMenu(activeMega)}
            onMouseLeave={scheduleCloseMega}
            className="absolute left-0 right-0 top-full bg-white text-slate-900 border-b border-slate-200 shadow-xl z-40"
          >
            <div className="max-w-[1440px] mx-auto px-6 lg:px-8 py-6">
              {activeMega === 'shop-all' && (
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">All Commercial Equipment Categories</h3>
                      <p className="text-xs text-slate-500">
                        Browse 17 verified departments across 22 authorized manufacturers
                      </p>
                    </div>
                    <Link
                      href="/shop"
                      onClick={() => setActiveMega(null)}
                      className="text-xs font-bold text-[#E76127] hover:underline inline-flex items-center gap-1"
                    >
                      Open Full Catalog <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-2.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-slate-50 text-xs font-medium text-slate-700 hover:text-[#E76127] transition-colors"
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="text-[11px] text-slate-400 tabular-nums ml-2">{cat.count}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {activeMega === 'brands' && (
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Authorized Equipment Manufacturers</h3>
                      <p className="text-xs text-slate-500">
                        22 client-authorized commercial equipment brands
                      </p>
                    </div>
                    <Link
                      href="/brands"
                      onClick={() => setActiveMega(null)}
                      className="text-xs font-bold text-[#E76127] hover:underline inline-flex items-center gap-1"
                    >
                      View All Brands <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-4 xl:grid-cols-6 gap-2.5">
                    {manufacturers.map((m) => (
                      <Link
                        key={m.slug}
                        href={`/brands/${m.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="flex items-center justify-between px-3 py-2 rounded border border-slate-100 bg-slate-50 hover:border-[#E76127] hover:bg-white text-xs font-semibold text-slate-800 hover:text-[#E76127] transition-colors"
                      >
                        <span className="truncate">{m.name}</span>
                        <span className="text-[11px] font-normal text-slate-400 ml-1 tabular-nums">{m.count}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {activeCategoryObj && (
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{activeCategoryObj.name}</h3>
                      <p className="text-xs text-slate-500">
                        {activeCategoryObj.count} commercial products across {activeCategoryObj.subcategories.length} subcategories
                      </p>
                    </div>
                    <Link
                      href={`/category/${activeCategoryObj.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="text-xs font-bold text-[#E76127] hover:underline inline-flex items-center gap-1"
                    >
                      Shop All {activeCategoryObj.name} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-2 max-h-72 overflow-y-auto pr-1">
                    {activeCategoryObj.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/category/${activeCategoryObj.slug}/${sub.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-slate-50 text-xs text-slate-700 hover:text-[#E76127] transition-colors"
                      >
                        <span className="truncate">{sub.name}</span>
                        <span className="text-[11px] text-slate-400 tabular-nums ml-2">{sub.count}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={closeMobileMenu} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#14181F] text-white">
              <span className="text-sm font-bold">Equipment Menu</span>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden">
              {/* Panel 1: Main Menu */}
              <div
                className={`absolute inset-0 overflow-y-auto divide-y divide-slate-100 transition-transform duration-300 ease-out ${
                  activeMobileCategory ? '-translate-x-full' : 'translate-x-0'
                }`}
              >
                <div className="p-3 space-y-1">
                  <Link
                    href="/"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-semibold text-slate-900 rounded hover:bg-slate-50"
                  >
                    Home
                  </Link>
                  <Link
                    href="/shop"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-semibold text-[#E76127] rounded hover:bg-slate-50"
                  >
                    Shop All Equipment
                  </Link>
                  <Link
                    href="/brands"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-semibold text-slate-900 rounded hover:bg-slate-50"
                  >
                    Authorized Brands (22)
                  </Link>
                </div>

                <div className="p-3">
                  <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Equipment Categories
                  </p>
                  <div className="space-y-0.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setExpandedMobileCat(cat.slug)}
                        className="w-full flex items-center justify-between px-3 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 hover:text-[#E76127] rounded-md transition-colors cursor-pointer"
                      >
                        <span className="truncate pr-2">{cat.name}</span>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 space-y-1">
                  <Link
                    href="/used-equipment"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Used Equipment
                  </Link>
                  <Link
                    href="/dishwasher-rental"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Dishwasher Rental Program
                  </Link>
                  <Link
                    href="/financing"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Restaurant Equipment Funding
                  </Link>
                  <Link
                    href="/warranty"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Extended Warranty (CPS)
                  </Link>
                  <Link
                    href="/locations"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Locations (Regina HQ)
                  </Link>
                  <Link
                    href="/guides"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Buying Guides
                  </Link>
                  <Link
                    href="/faq"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    FAQ
                  </Link>
                  <Link
                    href="/about"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    About Us
                  </Link>
                  <Link
                    href="/contact"
                    onClick={closeMobileMenu}
                    className="block px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>

              {/* Panel 2: Slide-In Category Subcategories */}
              <div
                className={`absolute inset-0 overflow-y-auto bg-white transition-transform duration-300 ease-out ${
                  activeMobileCategory ? 'translate-x-0' : 'translate-x-full'
                }`}
              >
                {activeMobileCategory && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setExpandedMobileCat(null)}
                      className="sticky top-0 z-10 w-full flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 hover:text-[#E76127] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 shrink-0" />
                      <span>Back to Equipment Menu</span>
                    </button>

                    <div className="p-4 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {activeMobileCategory.name}
                      </h3>
                      <Link
                        href={`/category/${activeMobileCategory.slug}`}
                        onClick={closeMobileMenu}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#E76127] hover:underline"
                      >
                        <span>View All {activeMobileCategory.name} ({activeMobileCategory.count.toLocaleString()})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="p-2 divide-y divide-slate-100">
                      {activeMobileCategory.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/category/${activeMobileCategory.slug}/${sub.slug}`}
                          onClick={closeMobileMenu}
                          className="flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#E76127] rounded-md transition-colors"
                        >
                          <span className="truncate pr-2">{sub.name}</span>
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {sub.count}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <Link
                href="/request-a-quote"
                onClick={closeMobileMenu}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#E76127] text-white text-sm font-bold rounded-md"
              >
                <FileText className="w-4 h-4" />
                Request a Quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
