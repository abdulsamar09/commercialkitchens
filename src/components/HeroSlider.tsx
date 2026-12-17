'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  href: string;
}

const SLIDES: HeroSlide[] = [
  {
    desktopSrc: '/images/01Banner.jpg',
    mobileSrc: '/images/imgi_132_Rethink-Bioclean-mobile-864x1536.webp',
    alt: 'One Family. Complete Commercial Kitchen Solutions — ReThink BioClean & Commercial Kitchens',
    href: '/request-a-quote',
  },
  {
    desktopSrc: '/images/imgi_118_View-Products-1536x430.jpg',
    mobileSrc: '/images/mobile-commercial-equipment.png',
    alt: 'Commercial Kitchen Equipment for Restaurants & Hotels — View Products',
    href: '/shop',
  },
  {
    desktopSrc: '/images/rb-slider2026.png',
    mobileSrc: '/images/Banner-01.jpg',
    alt: 'Janitorial Supplies, Restaurant Chemicals, Kitchen Equipment & Dishwasher Solutions',
    href: '/category/cleaning-products',
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Commercial Kitchen Banners"
    >
      {/* Slides Track */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {SLIDES.map((slide, idx) => (
          <Link
            key={slide.desktopSrc}
            href={slide.href}
            className="w-full shrink-0 block bg-white"
            aria-label={slide.alt}
          >
            {/* Desktop Banner (md and up) */}
            <img
              src={slide.desktopSrc}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="hidden md:block w-full h-auto object-contain"
            />
            {/* Mobile Portrait Banner (below md) */}
            <img
              src={slide.mobileSrc}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="block md:hidden w-full h-auto max-h-[82vh] object-contain mx-auto bg-white"
            />
          </Link>
        ))}
      </div>

      {/* Left / Right Arrow Controls */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md border border-slate-200 flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md border border-slate-200 flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-[2px]">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.desktopSrc}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Go to banner ${idx + 1}`}
            aria-current={idx === activeIndex ? 'true' : undefined}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex ? 'w-6 bg-[#E76127]' : 'w-2 bg-white/80 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
