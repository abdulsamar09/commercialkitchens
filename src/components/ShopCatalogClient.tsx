'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Filter,
  LayoutGrid,
  List,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import type { ProductQueryResult } from '@/types/catalog';
import { ProductCard } from '@/components/ProductCard';

interface ShopCatalogClientProps {
  initialData: ProductQueryResult;
  lockedCategory?: string; // slug
  lockedSubcategory?: string; // slug
  lockedManufacturer?: string; // slug
  initialQuery?: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  subcategoriesBar?: { name: string; slug: string; count: number; href: string }[];
}

export function ShopCatalogClient({
  initialData,
  lockedCategory = '',
  lockedSubcategory = '',
  lockedManufacturer = '',
  initialQuery = '',
  title,
  subtitle,
  breadcrumbs = [],
  subcategoriesBar = [],
}: ShopCatalogClientProps) {
  const [data, setData] = useState<ProductQueryResult>(initialData);
  const [loading, setLoading] = useState(false);
  const subcatTrackRef = useRef<HTMLDivElement>(null);

  const scrollSubcats = (direction: 'prev' | 'next') => {
    const el = subcatTrackRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'next' ? 200 : -200,
      behavior: 'smooth',
    });
  };

  // Filter states
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(lockedCategory);
  const [subcategory, setSubcategory] = useState(lockedSubcategory);
  const [selectedManufacturers, setSelectedManufacturers] = useState<string[]>(
    lockedManufacturer ? [lockedManufacturer] : []
  );
  const [hasPower, setHasPower] = useState(false);
  const [hasBtu, setHasBtu] = useState(false);
  const [hasSize, setHasSize] = useState(false);
  const [hasWeight, setHasWeight] = useState(false);
  const [equipmentOnly, setEquipmentOnly] = useState(false);
  const [sizeQuery, setSizeQuery] = useState('');
  const [weightQuery, setWeightQuery] = useState('');
  const [sort, setSort] = useState<'relevance' | 'title-asc' | 'title-desc' | 'manufacturer-asc' | 'item-asc'>('relevance');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Keep locked props synced on route navigation
  useEffect(() => {
    setData(initialData);
    setQ(initialQuery);
    setCategory(lockedCategory);
    setSubcategory(lockedSubcategory);
    setSelectedManufacturers(lockedManufacturer ? [lockedManufacturer] : []);
    setHasPower(false);
    setHasBtu(false);
    setHasSize(false);
    setHasWeight(false);
    setEquipmentOnly(false);
    setSizeQuery('');
    setWeightQuery('');
    setSort('relevance');
    setPage(1);
  }, [initialData, lockedCategory, lockedSubcategory, lockedManufacturer, initialQuery]);

  const fetchFiltered = async (overrides?: {
    q?: string;
    category?: string;
    subcategory?: string;
    manufacturers?: string[];
    hasPower?: boolean;
    hasBtu?: boolean;
    hasSize?: boolean;
    hasWeight?: boolean;
    equipmentOnly?: boolean;
    sizeQuery?: string;
    weightQuery?: string;
    sort?: 'relevance' | 'title-asc' | 'title-desc' | 'manufacturer-asc' | 'item-asc';
    page?: number;
  }) => {
    const nextQ = overrides?.q ?? q;
    const nextCat = overrides?.category ?? category;
    const nextSub = overrides?.subcategory ?? subcategory;
    const nextMfgs = overrides?.manufacturers ?? selectedManufacturers;
    const nextPower = overrides?.hasPower ?? hasPower;
    const nextBtu = overrides?.hasBtu ?? hasBtu;
    const nextSize = overrides?.hasSize ?? hasSize;
    const nextWeight = overrides?.hasWeight ?? hasWeight;
    const nextEquipOnly = overrides?.equipmentOnly ?? equipmentOnly;
    const nextSizeQ = overrides?.sizeQuery ?? sizeQuery;
    const nextWeightQ = overrides?.weightQuery ?? weightQuery;
    const nextSort = overrides?.sort ?? sort;
    const nextPage = overrides?.page ?? page;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set('q', nextQ.trim());
    if (nextCat) params.set('category', nextCat);
    if (nextSub) params.set('subcategory', nextSub);
    if (nextMfgs.length > 0) params.set('manufacturer', nextMfgs.join(','));
    if (nextPower) params.set('hasPower', 'true');
    if (nextBtu) params.set('hasBtu', 'true');
    if (nextSize) params.set('hasSize', 'true');
    if (nextWeight) params.set('hasWeight', 'true');
    if (nextEquipOnly) params.set('equipmentOnly', 'true');
    if (nextSizeQ.trim()) params.set('sizeQuery', nextSizeQ.trim());
    if (nextWeightQ.trim()) params.set('weightQuery', nextWeightQ.trim());
    if (nextSort !== 'relevance') params.set('sort', nextSort);
    params.set('page', String(nextPage));
    params.set('pageSize', '24');

    setLoading(true);
    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const json: ProductQueryResult = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleManufacturer = (slug: string) => {
    if (lockedManufacturer) return;
    const next = selectedManufacturers.includes(slug)
      ? selectedManufacturers.filter((s) => s !== slug)
      : [...selectedManufacturers, slug];
    setSelectedManufacturers(next);
    setPage(1);
    fetchFiltered({ manufacturers: next, page: 1 });
  };

  const handleCategoryChange = (slug: string) => {
    if (lockedCategory) return;
    const nextCat = category === slug ? '' : slug;
    setCategory(nextCat);
    setSubcategory('');
    setPage(1);
    fetchFiltered({ category: nextCat, subcategory: '', page: 1 });
  };

  const handleSubcategoryChange = (slug: string) => {
    if (lockedSubcategory) return;
    const nextSub = subcategory === slug ? '' : slug;
    setSubcategory(nextSub);
    setPage(1);
    fetchFiltered({ subcategory: nextSub, page: 1 });
  };

  const clearAllFilters = () => {
    setQ('');
    if (!lockedCategory) setCategory('');
    if (!lockedSubcategory) setSubcategory('');
    if (!lockedManufacturer) setSelectedManufacturers([]);
    setHasPower(false);
    setHasBtu(false);
    setHasSize(false);
    setHasWeight(false);
    setEquipmentOnly(false);
    setSizeQuery('');
    setWeightQuery('');
    setSort('relevance');
    setPage(1);
    fetchFiltered({
      q: '',
      category: lockedCategory,
      subcategory: lockedSubcategory,
      manufacturers: lockedManufacturer ? [lockedManufacturer] : [],
      hasPower: false,
      hasBtu: false,
      hasSize: false,
      hasWeight: false,
      equipmentOnly: false,
      sizeQuery: '',
      weightQuery: '',
      sort: 'relevance',
      page: 1,
    });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > data.totalPages || newPage === data.page) return;
    setPage(newPage);
    fetchFiltered({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(q.trim()) ||
    (!lockedCategory && Boolean(category)) ||
    (!lockedSubcategory && Boolean(subcategory)) ||
    (!lockedManufacturer && selectedManufacturers.length > 0) ||
    hasPower ||
    hasBtu ||
    hasSize ||
    hasWeight ||
    equipmentOnly ||
    Boolean(sizeQuery.trim()) ||
    Boolean(weightQuery.trim());

  const startItem = data.total === 0 ? 0 : (data.page - 1) * data.pageSize + 1;
  const endItem = Math.min(data.page * data.pageSize, data.total);

  const pageNumbers: number[] = [];
  const windowStart = Math.max(1, data.page - 2);
  const windowEnd = Math.min(data.totalPages, data.page + 2);
  for (let p = windowStart; p <= windowEnd; p++) pageNumbers.push(p);

  const sidebarContent = (
    <div className="space-y-6">
      {/* Keyword Search inside current view */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Filter by Keyword / Model
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchFiltered({ page: 1 });
          }}
          className="flex"
        >
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Model, Item #, keyword..."
            className="flex-1 min-w-0 h-9 px-2.5 text-xs border border-slate-300 rounded-l-md bg-white focus:outline-none focus:border-[#E76127]"
          />
          <button
            type="submit"
            className="h-9 px-3 bg-[#14181F] hover:bg-[#E76127] text-white rounded-r-md transition-colors cursor-pointer"
            aria-label="Apply keyword filter"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Category Filter */}
      {!lockedCategory && data.facets.categories.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
            Category
          </h3>
          <ul className="space-y-1 max-h-56 overflow-y-auto pr-1">
            {data.facets.categories.map((c) => {
              const active = category === c.slug;
              return (
                <li key={c.slug}>
                  <button
                    type="button"
                    onClick={() => handleCategoryChange(c.slug)}
                    className={`w-full flex items-center justify-between text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFF3ED] text-[#E76127] font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate pr-2">{c.name}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{c.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Subcategory Filter */}
      {!lockedSubcategory && data.facets.subcategories.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
            Subcategory / Product Type
          </h3>
          <ul className="space-y-1 max-h-60 overflow-y-auto pr-1">
            {data.facets.subcategories.map((s) => {
              const active = subcategory === s.slug;
              return (
                <li key={s.slug}>
                  <button
                    type="button"
                    onClick={() => handleSubcategoryChange(s.slug)}
                    className={`w-full flex items-center justify-between text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFF3ED] text-[#E76127] font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate pr-2">{s.name}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{s.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Manufacturer / Brand Filter */}
      {!lockedManufacturer && data.facets.manufacturers.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
            Manufacturer / Brand
          </h3>
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {data.facets.manufacturers.map((m) => {
              const checked = selectedManufacturers.includes(m.slug);
              return (
                <label
                  key={m.slug}
                  className="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-slate-100 cursor-pointer text-xs text-slate-700"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleManufacturer(m.slug)}
                      className="rounded border-slate-300 text-[#E76127] focus:ring-[#E76127]"
                    />
                    <span className={`truncate ${checked ? 'font-bold text-slate-900' : ''}`}>
                      {m.name}
                    </span>
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{m.count}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Technical Attributes Supported by Catalog Data */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Available Specifications
        </h3>
        <div className="space-y-2 text-xs text-slate-700">
          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasPower}
                onChange={(e) => {
                  const val = e.target.checked;
                  setHasPower(val);
                  setPage(1);
                  fetchFiltered({ hasPower: val, page: 1 });
                }}
                className="rounded border-slate-300 text-[#E76127]"
              />
              <span>Electrical Specs Listed</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">{data.facets.attributes.hasPower}</span>
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasBtu}
                onChange={(e) => {
                  const val = e.target.checked;
                  setHasBtu(val);
                  setPage(1);
                  fetchFiltered({ hasBtu: val, page: 1 });
                }}
                className="rounded border-slate-300 text-[#E76127]"
              />
              <span>Gas / BTU Units</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">{data.facets.attributes.hasBtu}</span>
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasSize}
                onChange={(e) => {
                  const val = e.target.checked;
                  setHasSize(val);
                  setPage(1);
                  fetchFiltered({ hasSize: val, page: 1 });
                }}
                className="rounded border-slate-300 text-[#E76127]"
              />
              <span>Dimensions Listed</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">{data.facets.attributes.hasSize}</span>
          </label>

          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasWeight}
                onChange={(e) => {
                  const val = e.target.checked;
                  setHasWeight(val);
                  setPage(1);
                  fetchFiltered({ hasWeight: val, page: 1 });
                }}
                className="rounded border-slate-300 text-[#E76127]"
              />
              <span>Weight Listed</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">{data.facets.attributes.hasWeight}</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={equipmentOnly}
              onChange={(e) => {
                const val = e.target.checked;
                setEquipmentOnly(val);
                setPage(1);
                fetchFiltered({ equipmentOnly: val, page: 1 });
              }}
              className="rounded border-slate-300 text-[#E76127]"
            />
            <span>Major Equipment Only</span>
          </label>
        </div>
      </div>

      {/* Size & Weight Attribute Search */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
          Size &amp; Weight Match
        </h3>
        <div>
          <label htmlFor="filter-size-input" className="block text-[11px] font-medium text-slate-600 mb-1">
            Size / Dimension contains
          </label>
          <input
            id="filter-size-input"
            type="text"
            value={sizeQuery}
            onChange={(e) => setSizeQuery(e.target.value)}
            onBlur={() => {
              setPage(1);
              fetchFiltered({ page: 1 });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setPage(1);
                fetchFiltered({ page: 1 });
              }
            }}
            placeholder='e.g. 24", 36", 60"'
            className="w-full h-8 px-2.5 text-xs border border-slate-300 rounded bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label htmlFor="filter-weight-input" className="block text-[11px] font-medium text-slate-600 mb-1">
            Weight contains
          </label>
          <input
            id="filter-weight-input"
            type="text"
            value={weightQuery}
            onChange={(e) => setWeightQuery(e.target.value)}
            onBlur={() => {
              setPage(1);
              fetchFiltered({ page: 1 });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setPage(1);
                fetchFiltered({ page: 1 });
              }
            }}
            placeholder="e.g. 100 lb, kg"
            className="w-full h-8 px-2.5 text-xs border border-slate-300 rounded bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={clearAllFilters}
            className="w-full py-2 px-3 text-xs font-bold text-[#E76127] bg-[#FFF3ED] border border-[#E76127]/30 rounded-md hover:bg-[#FFE6DA] transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#F8F9FB] min-h-screen">
      {/* Page Header / Breadcrumbs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-2 flex flex-wrap items-center gap-1.5">
              {breadcrumbs.map((b, idx) => (
                <React.Fragment key={b.label}>
                  {idx > 0 && <span>/</span>}
                  {b.href ? (
                    <Link href={b.href} className="hover:text-[#E76127]">
                      {b.label}
                    </Link>
                  ) : (
                    <span className="text-slate-800 font-semibold">{b.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h1>
              {subtitle && <p className="text-sm text-slate-600 mt-1 max-w-3xl">{subtitle}</p>}
            </div>
            <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200 shrink-0">
              Quote-first catalog &bull; Select items to request commercial pricing
            </div>
          </div>

          {subcategoriesBar.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Subcategories ({subcategoriesBar.length})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollSubcats('prev')}
                  aria-label="Scroll subcategories left"
                  className="sm:hidden w-7 h-7 rounded-full bg-white border border-slate-200 shadow-2xs text-slate-700 hover:text-[#E76127] hover:border-[#E76127] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div
                  ref={subcatTrackRef}
                  className="flex-1 min-w-0 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto sm:overflow-visible scroll-smooth pb-1 sm:pb-0 [&::-webkit-scrollbar]:hidden"
                  style={{ scrollbarWidth: 'none' }}
                >
                  {subcategoriesBar.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={sub.href}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 hover:border-[#E76127] hover:bg-[#FFF3ED] hover:text-[#E76127] whitespace-nowrap transition-colors shrink-0"
                    >
                      <span>{sub.name}</span>
                      <span className="text-[11px] text-slate-400 tabular-nums">({sub.count})</span>
                    </Link>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => scrollSubcats('next')}
                  aria-label="Scroll subcategories right"
                  className="sm:hidden w-7 h-7 rounded-full bg-white border border-slate-200 shadow-2xs text-slate-700 hover:text-[#E76127] hover:border-[#E76127] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content: 250px Sidebar + Product Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col lg:flex-row gap-7 items-start">
        {/* Desktop Left Sidebar (~250px) */}
        <aside className="hidden lg:block w-[250px] shrink-0 bg-white border border-slate-200 rounded-lg p-4 sticky top-28">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-[#E76127]" />
              Filter Catalog
            </span>
          </div>
          {sidebarContent}
        </aside>

        {/* Product Listing Column */}
        <div className="flex-1 min-w-0 w-full">
          {/* Shop Toolbar */}
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#14181F] text-white text-xs font-bold rounded-md cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                Filters
              </button>
              <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
                {loading ? (
                  'Updating results...'
                ) : data.total === 0 ? (
                  '0 products matched'
                ) : (
                  <>
                    Showing <strong className="text-slate-900">{startItem}–{endItem}</strong> of{' '}
                    <strong className="text-slate-900">{data.total.toLocaleString()}</strong> products
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="shop-sort-select" className="text-xs text-slate-500 hidden sm:inline">
                  Sort by:
                </label>
                <select
                  id="shop-sort-select"
                  value={sort}
                  onChange={(e) => {
                    const nextSort = e.target.value as typeof sort;
                    setSort(nextSort);
                    setPage(1);
                    fetchFiltered({ sort: nextSort, page: 1 });
                  }}
                  className="h-8 pl-2.5 pr-7 text-xs font-medium border border-slate-300 rounded bg-white text-slate-800 focus:outline-none focus:border-[#E76127]"
                >
                  <option value="relevance">Relevance</option>
                  <option value="title-asc">Name: A to Z</option>
                  <option value="title-desc">Name: Z to A</option>
                  <option value="manufacturer-asc">Manufacturer: A to Z</option>
                  <option value="item-asc">Item Number</option>
                </select>
              </div>

              <div className="inline-flex border border-slate-300 rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={`p-1.5 cursor-pointer ${
                    view === 'grid' ? 'bg-[#14181F] text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={`p-1.5 cursor-pointer ${
                    view === 'list' ? 'bg-[#14181F] text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {data.items.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
              <p className="text-base font-bold text-slate-900">No matching commercial equipment found</p>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing one or more filters or searching by manufacturer or item number.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 px-5 py-2.5 bg-[#E76127] text-white text-xs font-bold rounded-md hover:bg-[#CF4F19] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} view="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} view="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="mt-8 bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="text-xs text-slate-500 tabular-nums">
                Page {data.page} of {data.totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={data.page <= 1}
                  onClick={() => handlePageChange(data.page - 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>

                {windowStart > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handlePageChange(1)}
                      className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      1
                    </button>
                    {windowStart > 2 && <span className="px-1 text-xs text-slate-400">…</span>}
                  </>
                )}

                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePageChange(p)}
                    className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer tabular-nums ${
                      p === data.page
                        ? 'bg-[#E76127] text-white'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {windowEnd < data.totalPages && (
                  <>
                    {windowEnd < data.totalPages - 1 && <span className="px-1 text-xs text-slate-400">…</span>}
                    <button
                      type="button"
                      onClick={() => handlePageChange(data.totalPages)}
                      className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded hover:bg-slate-50 cursor-pointer tabular-nums"
                    >
                      {data.totalPages}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={data.page >= data.totalPages}
                  onClick={() => handlePageChange(data.page + 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </nav>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[88vw] bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#14181F] text-white">
              <span className="text-sm font-bold">Filter Equipment</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{sidebarContent}</div>
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2.5 bg-[#E76127] text-white text-xs font-bold rounded-md cursor-pointer"
              >
                Show {data.total.toLocaleString()} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
