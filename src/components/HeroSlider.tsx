'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  href: string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    desktopSrc: encodeURI('/images/banner 1.png'),
    mobileSrc: encodeURI('/images/banner mobile.png'),
    alt: 'Commercial Kitchens Store — Professional Ovens for Every Kitchen',
    href: '/category/cooking-equipment',
  },
  {
    desktopSrc: encodeURI('/images/banner 2.png'),
    mobileSrc: encodeURI('/images/banner2 mobile.png'),
    alt: 'Commercial Kitchens Store — Premium Food Preparation Solutions: Pizza, Packaging & Curing',
    href: '/category/preparation-equipment',
  },
  {
    desktopSrc: encodeURI('/images/banne 3.png'),
    mobileSrc: encodeURI('/images/mobile banner 3.png'),
    alt: 'Commercial Kitchens Store — Get the Equipment You Need. Pay Over Time. Up to 5-Year Financing.',
    href: '/financing',
  },
];

export function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/hero-banners')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.banners) && data.banners.length > 0) {
          setSlides(data.banners);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      className="relative w-full md:rounded-xl overflow-hidden md:border md:border-slate-200 md:shadow-sm bg-white group"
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
        {slides.map((slide, idx) => {
          const isLocalDesktop = slide.desktopSrc.startsWith('/');
          const isLocalMobile = slide.mobileSrc.startsWith('/');
          return (
            <Link
              key={slide.desktopSrc}
              href={slide.href}
              className="w-full shrink-0 block bg-white"
              aria-label={slide.alt}
            >
              {/* Desktop Banner (md and up) */}
              {isLocalDesktop ? (
                <Image
                  src={decodeURI(slide.desktopSrc)}
                  alt={slide.alt}
                  width={1440}
                  height={520}
                  sizes="(min-width: 768px) 1440px, 1px"
                  quality={82}
                  priority={idx === 0}
                  className="hidden md:block w-full h-auto object-contain"
                />
              ) : (
                <img
                  src={slide.desktopSrc}
                  alt={slide.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="hidden md:block w-full h-auto object-contain"
                />
              )}
              {/* Mobile Portrait Banner (below md — full width, edge-to-edge) */}
              {isLocalMobile ? (
                <Image
                  src={decodeURI(slide.mobileSrc)}
                  alt={slide.alt}
                  width={800}
                  height={900}
                  sizes="(max-width: 767px) 100vw, 1px"
                  quality={80}
                  priority={idx === 0}
                  className="block md:hidden w-full h-auto"
                />
              ) : (
                <img
                  src={slide.mobileSrc}
                  alt={slide.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="block md:hidden w-full h-auto"
                />
              )}
            </Link>
          );
        })}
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
        {slides.map((slide, idx) => (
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
