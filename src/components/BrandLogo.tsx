import React from 'react';
import { getBrandLogo } from '@/config/brandLogos';

interface BrandLogoProps {
  slug: string;
  name: string;
  className?: string;
  borderless?: boolean;
}

export function BrandLogo({
  slug,
  name,
  className = 'h-24',
  borderless = false,
}: BrandLogoProps) {
  const entry = getBrandLogo(slug);

  if (!entry) {
    return (
      <div
        className={`w-full flex items-center justify-center px-3 py-2 ${
          borderless ? '' : 'rounded-md border border-slate-200 bg-[#F8F9FB]'
        } ${className}`}
      >
        <span className="text-lg sm:text-xl font-black tracking-widest uppercase text-[#14181F]">
          {name}
        </span>
      </div>
    );
  }

  if (borderless) {
    return (
      <div
        className={`w-full flex items-center justify-center px-3 py-2 overflow-hidden ${className}`}
      >
        <img
          src={encodeURI(entry.src)}
          alt={`${name} official logo`}
          loading="lazy"
          decoding="async"
          className={`max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-200 group-hover:scale-105 ${
            entry.invertOnLight
              ? 'brightness-0'
              : entry.darkBg
                ? 'bg-[#14181F] rounded px-3 py-1.5'
                : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-md border flex items-center justify-center p-4 overflow-hidden ${
        entry.darkBg ? 'bg-[#14181F] border-slate-800' : 'bg-white border-slate-100'
      } ${className}`}
    >
      <img
        src={encodeURI(entry.src)}
        alt={`${name} official logo`}
        loading="lazy"
        decoding="async"
        className={`max-h-full max-w-full w-auto h-auto object-contain ${
          entry.invertOnLight ? 'brightness-0' : ''
        }`}
      />
    </div>
  );
}
