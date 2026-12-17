'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Plus, Check, ShieldCheck } from 'lucide-react';
import type { Product } from '@/types/catalog';
import { ProductImage } from '@/components/ProductImage';
import { useQuoteCart } from '@/context/QuoteCartContext';

interface ProductCardProps {
  product: Product;
  view?: 'grid' | 'list';
  compact?: boolean;
}

export function ProductCard({ product, view = 'grid', compact = false }: ProductCardProps) {
  const { items, addItem } = useQuoteCart();
  const inQuoteList = items.some((i) => i.id === product.id);

  const handleAddToQuote = () => {
    addItem({
      id: product.id,
      slug: product.slug,
      title: product.title,
      manufacturer: product.manufacturer,
      model: product.model,
      itemNumber: product.itemNumber,
      category: product.category,
      imageUrl: product.imageUrl,
    });
  };

  if (view === 'list') {
    return (
      <article className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row gap-5 hover:border-slate-300 hover:shadow-sm transition-all">
        <Link
          href={`/product/${product.slug}`}
          className="w-full sm:w-48 h-44 shrink-0 bg-[#F2F4F7] rounded-md p-3 flex items-center justify-center overflow-hidden border border-slate-100"
        >
          <ProductImage
            src={product.imageUrl}
            alt={`${product.manufacturer} ${product.title}`}
            manufacturer={product.manufacturer}
            model={product.model}
            category={product.category}
          />
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Link
                href={`/brands/${product.manufacturerSlug}`}
                className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wide bg-[#14181F] text-white hover:bg-[#E76127] transition-colors"
              >
                {product.manufacturer}
              </Link>
              {product.model && (
                <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded tabular-nums">
                  Model: {product.model}
                </span>
              )}
              {product.itemNumber && (
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Item #{product.itemNumber}
                </span>
              )}
            </div>

            <Link href={`/product/${product.slug}`} className="group">
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#E76127] transition-colors line-clamp-2">
                {product.title}
              </h3>
            </Link>

            <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
              {product.shortDescription}
            </p>

            {(product.size || product.powerRequirements || product.btu) && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5 text-xs text-slate-500">
                {product.size && <span><strong className="text-slate-700">Size:</strong> {product.size}</span>}
                {product.powerRequirements && (
                  <span><strong className="text-slate-700">Power:</strong> {product.powerRequirements}</span>
                )}
                {product.btu && <span><strong className="text-slate-700">BTU:</strong> {product.btu}</span>}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#2F6C09]">
              {product.isEquipment && (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#6FC030]" />
                  <span>CPS Extended Warranty &amp; Financing Inquiries Eligible</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href={`/product/${product.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 hover:border-slate-400 transition-colors"
              >
                View Details
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleAddToQuote}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  inQuoteList
                    ? 'bg-[#2F6C09] text-white hover:bg-[#245307]'
                    : 'bg-[#E76127] text-white hover:bg-[#CF4F19]'
                }`}
              >
                {inQuoteList ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Added to Quote
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Request a Quote
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden hover:border-slate-300 hover:shadow-md transition-all min-w-0">
      <Link
        href={`/product/${product.slug}`}
        className={`relative bg-white border-b border-slate-100 flex items-center justify-center overflow-hidden group ${
          compact ? 'h-24 sm:h-32 p-2 sm:p-3' : 'h-36 sm:h-52 p-2.5 sm:p-4'
        }`}
      >
        <div className="w-full h-full flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.02]">
          <ProductImage
            src={product.imageUrl}
            alt={`${product.manufacturer} ${product.title}`}
            manufacturer={product.manufacturer}
            model={product.model}
            category={product.category}
          />
        </div>
      </Link>

      <div className={`flex-1 flex flex-col min-w-0 ${compact ? 'p-1.5 sm:p-2.5' : 'p-2.5 sm:p-4'}`}>
        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
          <Link
            href={`/brands/${product.manufacturerSlug}`}
            className={`font-bold uppercase tracking-wider text-[#E76127] hover:underline truncate ${
              compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-[11px]'
            }`}
          >
            {product.manufacturer}
          </Link>
        </div>

        <Link href={`/product/${product.slug}`} className={`group ${compact ? 'mb-1.5 sm:mb-2' : 'mb-2.5'}`}>
          <h3
            className={`font-bold text-slate-900 group-hover:text-[#E76127] transition-colors line-clamp-2 ${
              compact
                ? 'text-[11px] sm:text-xs leading-snug min-h-[1.9rem] sm:min-h-[2rem]'
                : 'text-xs sm:text-sm min-h-[2rem] sm:min-h-[2.5rem]'
            }`}
          >
            {product.title}
          </h3>
        </Link>

        <div className={`mt-auto border-t border-slate-100 flex flex-col ${compact ? 'pt-1.5 gap-1.5' : 'pt-2 sm:pt-3 gap-1.5 sm:gap-2'}`}>
          <div className={`flex items-center justify-between gap-1 text-slate-500 ${compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-[11px]'}`}>
            <span className="truncate">{product.subcategory}</span>
          </div>

          <div className={`grid gap-1 sm:gap-1.5 mt-0.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 sm:gap-2 sm:mt-1'}`}>
            <Link
              href={`/product/${product.slug}`}
              className={`inline-flex items-center justify-center font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 hover:border-slate-300 transition-colors text-center ${
                compact ? 'px-1.5 py-1 text-[10px] sm:text-[11px]' : 'px-2 py-1.5 sm:px-2.5 sm:py-2 text-[11px] sm:text-xs'
              }`}
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={handleAddToQuote}
              className={`inline-flex items-center justify-center gap-1 font-semibold rounded-md transition-colors cursor-pointer ${
                compact ? 'px-1.5 py-1 text-[10px] sm:text-[11px]' : 'px-2 py-1.5 sm:px-2.5 sm:py-2 text-[11px] sm:text-xs'
              } ${
                inQuoteList
                  ? 'bg-[#2F6C09] text-white hover:bg-[#245307]'
                  : 'bg-[#E76127] text-white hover:bg-[#CF4F19]'
              }`}
            >
              {inQuoteList ? (
                <>
                  <Check className="w-3 h-3" />
                  In Quote
                </>
              ) : (
                'Request Quote'
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
