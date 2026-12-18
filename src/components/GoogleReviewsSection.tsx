'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_PROFILE } from '@/data/reviews';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const dim = size === 'lg' ? 'w-7 h-7' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const full = rating >= n;
        const half = !full && rating >= n - 0.5;
        return (
          <span key={n} className={`relative inline-flex ${dim}`}>
            <Star className={`${dim} text-[#D1D5DB] fill-[#D1D5DB]`} />
            {(full || half) && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: full ? '100%' : '50%' }}
              >
                <Star className={`${dim} text-[#FBBC05] fill-[#FBBC05]`} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function ReviewerAvatar({ name, src }: { name: string; src: string }) {
  const [failed, setFailed] = useState(false);
  const initial = name.trim().charAt(0).toUpperCase() || 'G';

  if (failed || !src) {
    return (
      <div className="w-10 h-10 rounded-full bg-[#14181F] text-white font-bold text-sm flex items-center justify-center shrink-0">
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
    />
  );
}

export function GoogleReviewsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="py-8 sm:py-14 bg-[#F8F9FB] border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-4 sm:mb-9">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            What Our Customers Say
          </h2>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Group Reviews (ReThink BioClean&reg; &mdash; Commercial Kitchens Store Group)
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 sm:gap-5 items-stretch">
          {/* Left Google Rating Summary Block */}
          <a
            href={GOOGLE_REVIEWS_PROFILE.placeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lg:w-[250px] shrink-0 py-2 lg:py-6 px-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 hover:opacity-90 transition-opacity"
          >
            <span className="text-2xl font-extrabold tracking-wide text-black uppercase">
              EXCELLENT
            </span>
            <StarRow rating={GOOGLE_REVIEWS_PROFILE.rating} size="lg" />
            <p className="text-sm text-slate-900 mt-0.5">
              Based on <strong className="font-bold">{GOOGLE_REVIEWS_PROFILE.totalReviews} reviews</strong>
            </p>
            <img
              src={encodeURI('/images/Google icon.svg')}
              alt="Google"
              loading="lazy"
              className="h-9 w-auto object-contain mt-1"
            />
          </a>

          {/* Right Carousel of Verified Google Reviews */}
          <div className="flex-1 min-w-0 relative">
            <button
              type="button"
              onClick={() => scrollTrack('prev')}
              aria-label="Previous customer reviews"
              className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:text-[#E76127] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={trackRef}
              className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2"
              style={{ scrollbarWidth: 'none' }}
            >
              {GOOGLE_REVIEWS.map((review) => {
                const isExpanded = Boolean(expandedIds[review.id]);
                const isLong = review.text.length > 180;
                return (
                  <article
                    key={review.id}
                    className="snap-start shrink-0 w-[85%] sm:w-[calc(50%-0.5rem)] xl:w-[calc(33.333%-0.7rem)] bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between shadow-2xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <ReviewerAvatar name={review.author} src={review.avatarUrl} />
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {review.author}
                            </h3>
                            <p className="text-xs text-slate-500">{review.relativeDate}</p>
                          </div>
                        </div>
                        <GoogleMark />
                      </div>

                      <div className="mt-3">
                        <StarRow rating={review.rating} />
                      </div>

                      <p
                        className={`text-xs sm:text-[13px] text-slate-700 leading-relaxed mt-3 ${
                          !isExpanded ? 'line-clamp-4' : ''
                        }`}
                      >
                        {review.text}
                      </p>

                      {isLong && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(review.id)}
                          className="mt-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          {isExpanded ? 'Show less' : 'Read more'}
                        </button>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <a
                        href={review.reviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-slate-500 hover:text-[#E76127] underline underline-offset-2"
                      >
                        View original review
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollTrack('next')}
              aria-label="Next customer reviews"
              className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:text-[#E76127] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
