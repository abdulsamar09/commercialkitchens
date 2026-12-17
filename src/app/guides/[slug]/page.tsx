import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GUIDES } from '@/data/guides';

interface GuideDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: GuideDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return { title: 'Guide Not Found' };
  return {
    title: guide.title,
    description: guide.summary,
  };
}

export default async function GuideDetailPage({ params }: GuideDetailPageProps) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E76127] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Helpful Guides
          </Link>
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="text-[#E76127]">{guide.category}</span>
            <span>&bull;</span>
            <span>{guide.readTime}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            {guide.title}
          </h1>
          <p className="text-base text-slate-600 mt-3">{guide.summary}</p>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
          <img
            src={encodeURI(guide.imageUrl)}
            alt={guide.title}
            className="w-full max-h-[400px] object-cover"
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-7">
          {guide.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">{sec.heading}</h2>
              {sec.body.map((para, i) => (
                <p key={i} className="text-sm text-slate-700 leading-relaxed">
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="bg-[#14181F] text-white rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Ready to source equipment for your kitchen?</h3>
            <p className="text-xs text-slate-300 mt-1">
              Explore our verified catalog or request a custom quote from our commercial sales team.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/shop"
              className="px-4 py-2.5 bg-white text-[#14181F] text-xs font-bold rounded-md hover:bg-slate-100"
            >
              Browse Equipment
            </Link>
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md"
            >
              Request Quote <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
