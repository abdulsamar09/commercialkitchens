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
  MapPin,
  ChevronDown,
  Menu,
  X,
  FileText,
  ArrowRight,
} from 'lucide-react';
import {
  SITE_CONFIG,
  PRIMARY_NAV_ITEMS,
  SHOP_EQUIPMENT_GROUPS,
  FINANCING_WARRANTY_LINKS,
} from '@/config/site';
import { useQuoteCart } from '@/context/QuoteCartContext';
import type { CategoryMeta, ManufacturerMeta, Product } from '@/types/catalog';

interface HeaderProps {
  categories: CategoryMeta[];
  manufacturers?: ManufacturerMeta[];
}

export function Header({ categories }: HeaderProps) {
  const router = useRouter();
  const { totalCount, openDrawer } = useQuoteCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [activeMenu, setActiveMenu] = useState<'shop-equipment' | 'financing-warranty' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [mobileExpandedGroup, setMobileExpandedGroup] = useState<string | null>(null);
  const [mobileFinancingOpen, setMobileFinancingOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const closeMenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categoryMap = new Map(categories.map((c) => [c.slug, c]));
  const totalCategorizedCount = categories.reduce((sum, c) => sum + c.count, 0);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileShopOpen(false);
    setMobileExpandedGroup(null);
    setMobileFinancingOpen(false);
  };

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
    closeMobileMenu();
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/shop');
    }
  };

  const openMenu = (key: 'shop-equipment' | 'financing-warranty') => {
    if (closeMenuTimer.current) clearTimeout(closeMenuTimer.current);
    setActiveMenu(key);
  };

  const scheduleCloseMenu = () => {
    if (closeMenuTimer.current) clearTimeout(closeMenuTimer.current);
    closeMenuTimer.current = setTimeout(() => setActiveMenu(null), 140);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs">
      {/* Top Utility Strip (present on every page) */}
      <div className="bg-[#14181F] text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
            <Link
              href="/locations"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#E76127] transition-colors truncate max-w-full"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E76127] shrink-0" />
              <span className="truncate">{SITE_CONFIG.contact.hqLabel}</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={SITE_CONFIG.contact.secondaryPhoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#E76127] transition-colors font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-[#E76127]" />
              <span className="tabular-nums">{SITE_CONFIG.contact.secondaryPhoneDisplay}</span>
            </a>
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
        </div>
      </div>

      {/* Main Header: Logo, Global Search, Quote Cart & Account */}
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

            <Link
              href="/"
              className="flex items-center shrink-0"
              aria-label="Commercial Kitchens Store Home"
            >
              <img
                src="/images/logo-commercial-kitchen-header.png"
                alt="Commercial Kitchens Store"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Center Product Search Bar */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-2xl relative">
            <form onSubmit={handleSearchSubmit} className="relative flex">
              <label htmlFor="header-product-search" className="sr-only">
                Search commercial equipment by name, model, item number, or brand
              </label>
              <input
                id="header-product-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setSearchOpen(true);
                }}
                placeholder="Search 5,800+ products by name, model #, item #, or brand…"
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

          {/* Right Action Controls: Account & Quote Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#E76127] rounded-md hover:bg-slate-100 transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Account</span>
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
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden bg-[#14181F] px-4 py-2.5">
          <form onSubmit={handleSearchSubmit} className="flex">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 5,800+ products by name, model #, item #, or brand…"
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

      {/* Desktop Primary Navigation: 6 Standard Items + 1 Prominent Get a Quote Button */}
      <nav
        className="hidden lg:block bg-[#14181F] text-white border-b border-slate-800 relative"
        aria-label="Primary Equipment Navigation"
        onMouseLeave={scheduleCloseMenu}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <ul className="flex items-center gap-2 xl:gap-4 text-[13px] font-medium">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isShopMega = 'hasMega' in item && item.hasMega;
              const isFinancingDrop = 'hasDropdown' in item && item.hasDropdown;
              const menuKey = isShopMega
                ? 'shop-equipment'
                : isFinancingDrop
                  ? 'financing-warranty'
                  : null;

              return (
                <li
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => (menuKey ? openMenu(menuKey) : setActiveMenu(null))}
                >
                  <Link
                    href={item.href}
                    onClick={() => setActiveMenu(null)}
                    className={`inline-flex items-center gap-1 px-3 py-3.5 whitespace-nowrap transition-colors hover:text-[#E76127] ${
                      activeMenu && activeMenu === menuKey ? 'text-[#E76127]' : 'text-slate-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    {menuKey && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
                  </Link>

                  {/* 3-Item Dropdown for Financing & Warranty */}
                  {isFinancingDrop && activeMenu === 'financing-warranty' && (
                    <div
                      onMouseEnter={() => openMenu('financing-warranty')}
                      onMouseLeave={scheduleCloseMenu}
                      className="absolute left-0 top-full w-64 bg-white text-slate-900 border border-slate-200 rounded-b-lg shadow-xl py-2 z-50"
                    >
                      {FINANCING_WARRANTY_LINKS.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setActiveMenu(null)}
                          className="block px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#E76127] transition-colors"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <Link
            href="/request-a-quote"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md shadow-2xs transition-colors shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Get a Quote</span>
          </Link>
        </div>

        {/* Shop Equipment 5-Column Grouped Mega-Menu (No subcategory links) */}
        {activeMenu === 'shop-equipment' && (
          <div
            onMouseEnter={() => openMenu('shop-equipment')}
            onMouseLeave={scheduleCloseMenu}
            className="absolute left-0 right-0 top-full bg-white text-slate-900 border-b border-slate-200 shadow-xl z-40"
          >
            <div className="max-w-[1440px] mx-auto px-6 lg:px-8 py-6">
              <div className="grid grid-cols-5 gap-6">
                {SHOP_EQUIPMENT_GROUPS.map((group) => (
                  <div key={group.title} className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#E76127] pb-2 border-b border-slate-200">
                      {group.title}
                    </h3>
                    <ul className="space-y-1">
                      {group.items.map((item) => {
                        const cat = categoryMap.get(item.slug);
                        return (
                          <li key={item.slug}>
                            <Link
                              href={`/category/${item.slug}`}
                              onClick={() => setActiveMenu(null)}
                              className="flex items-center justify-between py-1.5 px-2 -mx-2 rounded hover:bg-slate-50 text-xs font-medium text-slate-700 hover:text-[#E76127] transition-colors"
                            >
                              <span className="truncate pr-2">{item.label}</span>
                              <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                                ({(cat?.count ?? 0).toLocaleString()})
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-700">
                <Link
                  href="/shop"
                  onClick={() => setActiveMenu(null)}
                  className="text-[#E76127] hover:underline font-bold"
                >
                  Shop All Equipment ({totalCategorizedCount.toLocaleString()})
                </Link>
                <span className="text-slate-300" aria-hidden="true">&middot;</span>
                <Link
                  href="/used-equipment"
                  onClick={() => setActiveMenu(null)}
                  className="hover:text-[#E76127] transition-colors"
                >
                  Used Equipment
                </Link>
                <span className="text-slate-300" aria-hidden="true">&middot;</span>
                <Link
                  href="/brands"
                  onClick={() => setActiveMenu(null)}
                  className="hover:text-[#E76127] transition-colors"
                >
                  Brands A–Z
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Accordion Navigation Drawer (7-Item Structure) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={closeMobileMenu} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#14181F] text-white shrink-0">
              <span className="text-sm font-bold">Menu</span>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="p-2 rounded hover:bg-white/10 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {/* 1. Shop Equipment (Accordion -> 5 Groups -> Category Links) */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileShopOpen((prev) => !prev)}
                  className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                  aria-expanded={mobileShopOpen}
                >
                  <span>Shop Equipment</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      mobileShopOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileShopOpen && (
                  <div className="bg-slate-50 px-3 pb-3 space-y-1">
                    {SHOP_EQUIPMENT_GROUPS.map((group) => {
                      const groupOpen = mobileExpandedGroup === group.title;
                      return (
                        <div key={group.title} className="bg-white border border-slate-200 rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setMobileExpandedGroup((prev) =>
                                prev === group.title ? null : group.title
                              )
                            }
                            className="w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 text-left text-xs font-bold text-slate-800 hover:text-[#E76127] cursor-pointer"
                            aria-expanded={groupOpen}
                          >
                            <span className="pr-2">{group.title}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                                groupOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {groupOpen && (
                            <ul className="border-t border-slate-100 divide-y divide-slate-100 bg-slate-50/50">
                              {group.items.map((item) => {
                                const cat = categoryMap.get(item.slug);
                                return (
                                  <li key={item.slug}>
                                    <Link
                                      href={`/category/${item.slug}`}
                                      onClick={closeMobileMenu}
                                      className="min-h-[44px] flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:text-[#E76127]"
                                    >
                                      <span className="truncate pr-2">{item.label}</span>
                                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                                        ({(cat?.count ?? 0).toLocaleString()})
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      );
                    })}

                    <div className="pt-2 px-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-700">
                      <Link
                        href="/shop"
                        onClick={closeMobileMenu}
                        className="text-[#E76127] hover:underline font-bold py-1"
                      >
                        Shop All Equipment ({totalCategorizedCount.toLocaleString()})
                      </Link>
                      <span className="text-slate-300" aria-hidden="true">&middot;</span>
                      <Link
                        href="/brands"
                        onClick={closeMobileMenu}
                        className="hover:text-[#E76127] py-1"
                      >
                        Brands A–Z
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Brands */}
              <Link
                href="/brands"
                onClick={closeMobileMenu}
                className="min-h-[44px] flex items-center px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Brands
              </Link>

              {/* 3. Restaurants */}
              <Link
                href="/restaurants"
                onClick={closeMobileMenu}
                className="min-h-[44px] flex items-center px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Restaurants
              </Link>

              {/* 4. Financing & Warranty (Accordion -> 3 Approved Links) */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileFinancingOpen((prev) => !prev)}
                  className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
                  aria-expanded={mobileFinancingOpen}
                >
                  <span>Financing &amp; Warranty</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      mobileFinancingOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileFinancingOpen && (
                  <div className="bg-slate-50 divide-y divide-slate-100 border-t border-slate-100">
                    {FINANCING_WARRANTY_LINKS.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={closeMobileMenu}
                        className="min-h-[44px] flex items-center px-6 py-2.5 text-xs font-semibold text-slate-700 hover:text-[#E76127]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Used Equipment */}
              <Link
                href="/used-equipment"
                onClick={closeMobileMenu}
                className="min-h-[44px] flex items-center px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Used Equipment
              </Link>

              {/* 6. Locations */}
              <Link
                href="/locations"
                onClick={closeMobileMenu}
                className="min-h-[44px] flex items-center px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Locations
              </Link>
            </div>

            {/* 7. Get a Quote (Prominent Button) */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0">
              <Link
                href="/request-a-quote"
                onClick={closeMobileMenu}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-sm font-bold rounded-md transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Get a Quote</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
