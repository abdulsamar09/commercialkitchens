import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { GUIDES } from '@/data/guides';

export const metadata: Metadata = {
  title: 'Helpful Guides & Resources',
  description:
    'Commercial kitchen equipment buying guides, kitchen planning checklists, beverage station selection, and preventive maintenance resources.',
};

export default function GuidesPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Knowledge Center
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Helpful Guides &amp; Resources
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Equipment buying guides, commercial kitchen planning workflows, utility preparation tips, and maintenance references.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#E76127] hover:shadow-md transition-all"
          >
            <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
              <img
                src={encodeURI(guide.imageUrl)}
                alt={guide.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#E76127] mb-2">
                  <span>{guide.category}</span>
                  <span className="text-slate-400 font-normal">{guide.readTime}</span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-[#E76127] transition-colors">
                  {guide.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{guide.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E76127] mt-5 pt-4 border-t border-slate-100">
                <BookOpen className="w-4 h-4" />
                Read Full Guide
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
