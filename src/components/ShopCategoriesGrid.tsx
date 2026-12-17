'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CategoryMeta } from '@/types/catalog';
import { getCategoryImage } from '@/config/categoryImages';

interface ShopCategoriesGridProps {
  categories: CategoryMeta[];
  initialCount?: number;
}

export function ShopCategoriesGrid({
  categories,
  initialCount = 8,
}: ShopCategoriesGridProps) {
  const [expanded, setExpanded] = useState(false);

  const visibleCategories = expanded ? categories : categories.slice(0, initialCount);
  const remainingCount = Math.max(0, categories.length - initialCount);

  return (
    <div>
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {visibleCategories.map((cat) => {
          const imgSrc = getCategoryImage(cat.slug, cat.imageUrl);
          return (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-2xs">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-slate-400 p-2">
                    {cat.name}
                  </div>
                )}
              </div>
              <h3 className="mt-2 sm:mt-2.5 text-[11px] sm:text-sm font-medium text-slate-800 group-hover:text-[#E76127] transition-colors leading-snug line-clamp-2 px-0.5">
                {cat.name}
              </h3>
            </Link>
          );
        })}
      </div>

      {remainingCount > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-[#E76127] hover:bg-[#CF4F19] rounded-md shadow-xs transition-colors cursor-pointer"
          >
            {expanded ? (
              <>
                Show Less Categories
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                View More Categories ({remainingCount} More)
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
