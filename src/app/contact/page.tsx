import type { Metadata } from 'next';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ContactForm } from '@/components/forms/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact Commercial Kitchens Store in Regina, Saskatchewan for equipment inquiries, custom commercial quotes, financing information, and CPS extended warranty support.',
};

export default function ContactPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Commercial Sales &amp; Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">Contact Us</h1>
          <p className="text-base text-slate-300 mt-2 max-w-2xl">
            Reach out to our commercial equipment team for specifications, multi-unit project inquiries, financing questions, or warranty support.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <h2 className="text-xl font-extrabold text-slate-900 mb-1">
            Send a General Contact Inquiry
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Validated server-side and prepared for Monday.com CRM routing.
          </p>
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Business Contact Information
          </h2>

          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <a
                  href={SITE_CONFIG.contact.secondaryPhoneHref}
                  className="font-bold text-slate-900 hover:text-[#E76127] transition-colors block tabular-nums"
                >
                  {SITE_CONFIG.contact.secondaryPhoneDisplay}
                </a>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="font-bold text-slate-900 hover:text-[#E76127] transition-colors block tabular-nums mt-0.5"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
                <p className="text-xs text-slate-500 mt-0.5">{SITE_CONFIG.contact.phoneNote}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#6FC030] shrink-0 mt-0.5" />
              <div>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="font-bold text-slate-900 hover:text-[#E76127] transition-colors"
                >
                  {SITE_CONFIG.contact.email}
                </a>
                <p className="text-xs text-slate-500">{SITE_CONFIG.contact.emailNote}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Address</p>
                <p className="text-xs text-slate-600">{SITE_CONFIG.contact.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Business Hours</p>
                <p className="text-xs text-slate-600">{SITE_CONFIG.contact.hours}</p>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
