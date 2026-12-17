'use client';

import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string | null;
  alt: string;
  manufacturer?: string;
  model?: string | null;
  category?: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  manufacturer,
  model,
  category,
  className = '',
  priority = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2F4F7] text-center p-4 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center mb-2 shadow-2xs">
          <Package className="w-6 h-6 text-slate-400" strokeWidth={1.6} />
        </div>
        {manufacturer && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            {manufacturer}
          </span>
        )}
        {model && (
          <span className="text-[11px] font-mono text-slate-500 mt-0.5 line-clamp-1">
            Model: {model}
          </span>
        )}
        <span className="text-[10px] text-slate-400 mt-1 line-clamp-1">
          {category || 'Image Pending'}
        </span>
      </div>
    );
  }

  return (
    // Using native <img> with object-contain preserves equipment aspect ratio across 5,800+ external manufacturer URLs
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-contain w-full h-full ${className}`}
    />
  );
}
