'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GuideArticle } from '@/data/guides';

interface GuidesSectionProps {
  guides: GuideArticle[];
}

export function GuidesSection({ guides }: GuidesSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(guides.length - 1, index));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      setActiveIndex(clamped);
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const children = Array.from(el.children) as HTMLElement[];
    let closestIdx = 0;
    let minDiff = Infinity;
    children.forEach((child, idx) => {
      const diff = Math.abs(child.offsetLeft - el.offsetLeft - el.scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  return (
    <section className="py-14 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
              Knowledge Center
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Helpful Guides &amp; Resources
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Practical buying guides, kitchen planning checklists, and preventive maintenance resources.
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E76127] hover:underline"
            >
              All Guides <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Mobile Slider Arrows */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous guide"
                className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex === guides.length - 1}
                aria-label="Next guide"
                className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Horizontal Slider / Desktop 4-Column Grid */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0"
          style={{ scrollbarWidth: 'none' }}
        >
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="snap-start shrink-0 w-[84%] sm:w-[70%] md:w-auto group bg-[#F8F9FB] border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-[#E76127] hover:bg-white transition-all"
            >
              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
                <img
                  src={encodeURI(guide.imageUrl)}
                  alt={guide.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#E76127] mb-2">
                    <span>{guide.category}</span>
                    <span className="text-slate-400 font-normal">{guide.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#E76127] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-[#E76127] mt-4">
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Guide
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile Slider Dots */}
        <div className="flex md:hidden items-center justify-center gap-1.5 mt-4">
          {guides.map((guide, idx) => (
            <button
              key={guide.slug}
              type="button"
              onClick={() => scrollToIndex(idx)}
              aria-label={`View guide ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-6 bg-[#E76127]' : 'w-2 bg-slate-300'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
