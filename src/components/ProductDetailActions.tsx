'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ClipboardList, Landmark, Plus, Minus } from 'lucide-react';
import type { Product } from '@/types/catalog';
import { useQuoteCart } from '@/context/QuoteCartContext';

interface ProductDetailActionsProps {
  product: Product;
}

export function ProductDetailActions({ product }: ProductDetailActionsProps) {
  const { items, addItem } = useQuoteCart();
  const [qty, setQty] = useState(1);
  const inCart = items.some((i) => i.id === product.id);

  const handleAdd = () => {
    addItem(
      {
        id: product.id,
        slug: product.slug,
        title: product.title,
        manufacturer: product.manufacturer,
        model: product.model,
        itemNumber: product.itemNumber,
        category: product.category,
        imageUrl: product.imageUrl,
      },
      qty
    );
  };

  const financingUrl = `/financing?equipment=${encodeURIComponent(
    `${product.manufacturer} ${product.title}`
  )}&model=${encodeURIComponent(product.model || product.itemNumber || product.id)}`;

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center border border-slate-300 rounded-md bg-white h-11">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 h-full text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(999, q + 1))}
            className="px-3 h-full text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`flex-1 min-w-[200px] h-11 px-6 rounded-md font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            inCart
              ? 'bg-[#2F6C09] hover:bg-[#245307] text-white'
              : 'bg-[#E76127] hover:bg-[#CF4F19] text-white'
          }`}
        >
          {inCart ? (
            <>
              <Check className="w-4 h-4" />
              <span>Added to Quote List</span>
            </>
          ) : (
            <>
              <ClipboardList className="w-4 h-4" />
              <span>Add to Quote Request</span>
            </>
          )}
        </button>

        <a
          href="#product-quote-form"
          className="h-11 px-5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm inline-flex items-center justify-center transition-colors"
        >
          Direct Quote Form
        </a>
      </div>

      {product.isEquipment && (
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={financingUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#14181F] hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            <Landmark className="w-3.5 h-3.5 text-[#E76127]" />
            <span>Inquire About Financing (Up to 5 Years)</span>
          </Link>
        </div>
      )}
    </div>
  );
}
