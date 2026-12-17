import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Commercial Kitchens commercial restaurant equipment website.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
          <p className="text-xs text-slate-400 mt-1">
            Client-Editable Legal Document &bull; {SITE_CONFIG.legal.entityName}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
          <p className="p-3 rounded bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-600">
            <strong>Notice for Client Review:</strong> Review and customize this Privacy Policy with your legal counsel before launch to reflect your exact entity name, jurisdiction, CRM/Monday.com data retention, and cookie practices.
          </p>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">1. Information We Collect</h2>
            <p>
              When you submit a Request a Quote, Financing Inquiry, Contact Form, or Newsletter subscription, we collect the contact and equipment details you provide (such as full name, business name, email address, phone number, and requested equipment models) so our sales team can respond to your inquiry.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">2. How We Use Information</h2>
            <p>
              Submitted inquiry information is used solely to prepare equipment quotations, coordinate financing inquiries when requested, provide CPS extended warranty details when requested, and communicate regarding your commercial equipment project.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">3. Data Handling &amp; Security</h2>
            <p>
              Form submissions are validated server-side and transmitted securely to our sales workflow systems. Do not submit sensitive financial account numbers or payment card details through general quote or contact forms.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900">4. Contact</h2>
            <p>
              For privacy inquiries, contact us at{' '}
              <span className="font-semibold">{SITE_CONFIG.contact.email}</span>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
