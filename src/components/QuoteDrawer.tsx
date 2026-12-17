'use client';

import React from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ClipboardList, ArrowRight } from 'lucide-react';
import { useQuoteCart } from '@/context/QuoteCartContext';
import { ProductImage } from '@/components/ProductImage';

export function QuoteDrawer() {
  const { items, totalCount, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useQuoteCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Quote Request List">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={closeDrawer}
      />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#14181F] text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-[#E76127]" />
            <div>
              <h2 className="text-base font-bold">Quote Request List ({totalCount})</h2>
              <p className="text-xs text-slate-300">Request commercial pricing for selected items</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close quote list"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-14 px-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <ClipboardList className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Your quote list is empty</p>
              <p className="text-xs text-slate-500 mt-1">
                Browse our catalog and click &ldquo;Request Quote&rdquo; on any item to build an itemized commercial quote.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 bg-[#E76127] text-white text-xs font-semibold rounded-md hover:bg-[#CF4F19]"
              >
                Browse Equipment
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 border border-slate-200 rounded-lg bg-white"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="w-16 h-16 shrink-0 bg-[#F2F4F7] rounded p-1.5 flex items-center justify-center"
                >
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.title}
                    manufacturer={item.manufacturer}
                    model={item.model}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E76127]">
                    {item.manufacturer}
                  </span>
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="block text-xs font-semibold text-slate-900 hover:text-[#E76127] line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {item.model ? `Model: ${item.model}` : `Item #${item.itemNumber || item.id}`}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-slate-200 rounded">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-2.5">
            <p className="text-[11px] text-slate-500">
              Pricing is provided via tailored commercial quotation. Online checkout is disabled until pricing is confirmed.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
              >
                View Quote Cart
              </Link>
              <Link
                href="/request-a-quote"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#E76127] rounded-md hover:bg-[#CF4F19]"
              >
                Submit Quote
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
