import React from 'react';
import { getBrandLogo } from '@/config/brandLogos';

interface BrandLogoProps {
  slug: string;
  name: string;
  className?: string;
}

export function BrandLogo({ slug, name, className = 'h-24' }: BrandLogoProps) {
  const entry = getBrandLogo(slug);

  if (!entry) {
    return (
      <div
        className={`w-full rounded-md border border-slate-200 bg-[#F8F9FB] flex items-center justify-center px-4 py-3 ${className}`}
      >
        <span className="text-xl font-black tracking-widest uppercase text-[#14181F]">
          {name}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-md border flex items-center justify-center p-4 overflow-hidden ${
        entry.darkBg
          ? 'bg-[#14181F] border-slate-800'
          : 'bg-white border-slate-100'
      } ${className}`}
    >
      <img
        src={encodeURI(entry.src)}
        alt={`${name} official logo`}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full w-auto h-auto object-contain"
      />
    </div>
  );
}
