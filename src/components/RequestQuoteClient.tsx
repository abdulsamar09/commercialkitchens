'use client';

import React from 'react';
import Link from 'next/link';
import { ClipboardList, Trash2, ArrowRight } from 'lucide-react';
import { useQuoteCart } from '@/context/QuoteCartContext';
import { ProductImage } from '@/components/ProductImage';
import { QuoteRequestForm } from '@/components/forms/QuoteRequestForm';

interface RequestQuoteClientProps {
  prefillEquipment?: string;
  prefillModelOrItem?: string;
}

export function RequestQuoteClient({
  prefillEquipment = '',
  prefillModelOrItem = '',
}: RequestQuoteClientProps) {
  const { items, removeItem, updateQuantity } = useQuoteCart();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Commercial B2B Quotations
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">Request a Quote</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
            Submit your equipment requirements or your consolidated Quote List below. Our sales team reviews availability, freight, and volume pricing.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <h2 className="text-xl font-extrabold text-slate-900 mb-2">
            Your Quote Inquiry Details
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            All quote submissions are validated server-side and prepared for Monday.com CRM sales routing.
          </p>
          <QuoteRequestForm
            includeCartItems
            prefillEquipment={prefillEquipment}
            prefillModelOrItem={prefillModelOrItem}
            sourcePage="/request-a-quote"
          />
        </div>

        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#E76127]" />
              <h2 className="text-base font-extrabold text-slate-900">
                Quote List Items ({items.length})
              </h2>
            </div>
            <Link href="/shop" className="text-xs font-bold text-[#E76127] hover:underline">
              + Add More
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-500">
                No items are currently in your Quote Cart. You can enter equipment details directly in the form or browse the catalog to add units.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 mt-3 text-xs font-bold text-[#E76127] hover:underline"
              >
                Browse Equipment <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
              {items.map((item) => (
                <li key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#F2F4F7] rounded p-1 shrink-0 flex items-center justify-center">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.title}
                      manufacturer={item.manufacturer}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase text-[#E76127]">
                      {item.manufacturer}
                    </span>
                    <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {item.model ? `Model: ${item.model}` : `Item #${item.itemNumber || item.id}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, Number(e.target.value) || 1)}
                      aria-label={`Quantity for ${item.title}`}
                      className="w-14 h-8 px-2 text-xs text-center border border-slate-300 rounded tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
