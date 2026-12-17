import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="bg-[#F8F9FB] min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-[#FFF3ED] text-[#E76127] text-xs font-bold uppercase tracking-wider">
          404 &bull; Page Not Found
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="text-sm text-slate-600">
          The equipment or page you requested may have moved. Browse our catalog or return to the homepage.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 bg-[#14181F] hover:bg-slate-800 text-white text-xs font-bold rounded-md"
          >
            Go to Homepage
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md"
          >
            Browse Equipment <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
