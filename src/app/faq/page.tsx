import type { Metadata } from 'next';
import Link from 'next/link';
import { FAQS } from '@/data/faqs';
import { FaqAccordion } from '@/components/FaqAccordion';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers about commercial equipment quotes, authorized manufacturers, financing options up to 5 years, CPS extended warranty, and shipping policies.',
};

export default function FaqPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Help &amp; Policies
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Verified answers regarding our quote-first workflow, authorized brands, financing, and CPS extended warranty. Policy items marked editable are ready for final client terms.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <FaqAccordion items={FAQS} />
        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Still have questions?</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Reach out to our team for model-specific specs, freight quotes, or financing options.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md shrink-0"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
