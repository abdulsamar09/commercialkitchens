'use client';

import React from 'react';
import Link from 'next/link';
import { ClipboardList, Trash2, Plus, Minus, ArrowRight, Info } from 'lucide-react';
import { useQuoteCart } from '@/context/QuoteCartContext';
import { ProductImage } from '@/components/ProductImage';

export default function CartPage() {
  const { items, totalCount, updateQuantity, removeItem, clearCart } = useQuoteCart();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Quote Basket
          </span>
          <h1 className="text-3xl font-extrabold mt-1">
            Commercial Quote Cart ({totalCount} {totalCount === 1 ? 'Unit' : 'Units'})
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
            Review your selected commercial equipment items below and proceed to submit a consolidated quote request.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="mb-6 p-4 rounded-lg bg-[#FFF3ED] border border-[#F5C5AE] flex items-start gap-2.5 text-xs text-slate-800">
          <Info className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
          <div>
            <strong>Quote-First Mode Active:</strong> Online payment checkout is disabled until the client confirms pricing and checkout settings. Submitting your cart sends an itemized quote request directly to our commercial sales team.
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <ClipboardList className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="text-lg font-extrabold text-slate-900">Your Quote Cart is empty</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Add equipment from our catalog to compare items and request an itemized commercial quotation.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md"
            >
              Browse Equipment Catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Selected Equipment</h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
              <ul className="divide-y divide-slate-200">
                {items.map((item) => (
                  <li key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <Link
                      href={`/product/${item.slug}`}
                      className="w-20 h-20 bg-[#F2F4F7] rounded-md p-2 shrink-0 flex items-center justify-center"
                    >
                      <ProductImage
                        src={item.imageUrl}
                        alt={item.title}
                        manufacturer={item.manufacturer}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#E76127]">
                        {item.manufacturer}
                      </span>
                      <Link
                        href={`/product/${item.slug}`}
                        className="block text-sm font-bold text-slate-900 hover:text-[#E76127]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        {item.model ? `Model: ${item.model}` : ''}{' '}
                        {item.itemNumber ? `• Item #${item.itemNumber}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="inline-flex items-center border border-slate-300 rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Quote Summary</h2>
              <div className="space-y-2 text-sm border-b border-slate-200 pb-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Distinct SKUs</span>
                  <span className="font-bold tabular-nums">{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Units</span>
                  <span className="font-bold tabular-nums">{totalCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pricing</span>
                  <span className="font-semibold text-[#E76127]">Provided via Quote</span>
                </div>
              </div>
              <Link
                href="/request-a-quote"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#E76127] hover:bg-[#CF4F19] text-white text-sm font-bold rounded-md transition-colors"
              >
                <span>Proceed to Quote Request</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop"
                className="w-full inline-flex items-center justify-center py-2.5 px-4 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-md"
              >
                Continue Browsing Catalog
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
