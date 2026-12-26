import React from 'react';
import Link from 'next/link';
import type { CategoryMeta } from '@/types/catalog';
import { getCategoryImage } from '@/config/categoryImages';

export interface FeaturedCategoryTileItem {
  label: string;
  slug: string;
  imageUrl?: string | null;
}

interface ShopCategoriesGridProps {
  categories: (CategoryMeta | FeaturedCategoryTileItem)[];
}

export function ShopCategoriesGrid({ categories }: ShopCategoriesGridProps) {
  const tiles = categories.slice(0, 8);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
      {tiles.map((cat) => {
        const displayName = 'label' in cat ? cat.label : cat.name;
        const imgSrc = getCategoryImage(cat.slug, cat.imageUrl ?? null);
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
                  alt={displayName}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-slate-400 p-2">
                  {displayName}
                </div>
              )}
            </div>
            <h3 className="mt-2 sm:mt-2.5 text-[11px] sm:text-sm font-medium text-slate-800 group-hover:text-[#E76127] transition-colors leading-snug line-clamp-2 px-0.5">
              {displayName}
            </h3>
          </Link>
        );
      })}
    </div>
  );
}
