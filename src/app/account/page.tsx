'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, ClipboardList, LogOut, ArrowRight, Info } from 'lucide-react';
import { useQuoteCart } from '@/context/QuoteCartContext';

interface SavedQuoteEntry {
  submissionId: string;
  submittedAt: string;
  equipmentInterested: string;
  modelOrItem: string;
  businessName: string;
  crmStatus: string;
}

export default function AccountPage() {
  const { items, totalCount } = useQuoteCart();
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [businessInput, setBusinessInput] = useState('');
  const [quoteHistory, setQuoteHistory] = useState<SavedQuoteEntry[]>([]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('ck_account_user_v1');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setAccountEmail(parsed.email || null);
        setBusinessInput(parsed.business || '');
      }
      const hist = localStorage.getItem('ck_account_quotes_v1');
      if (hist) {
        setQuoteHistory(JSON.parse(hist));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    localStorage.setItem(
      'ck_account_user_v1',
      JSON.stringify({ email: emailInput.trim(), business: businessInput.trim() })
    );
    setAccountEmail(emailInput.trim());
  };

  const handleSignOut = () => {
    localStorage.removeItem('ck_account_user_v1');
    setAccountEmail(null);
  };

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E76127]">
            Customer Portal
          </span>
          <h1 className="text-3xl font-extrabold mt-1">My Account</h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Track your active Quote Cart items and recent quote submissions from this browser session.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#E76127]" />
            <h2 className="text-lg font-extrabold text-slate-900">
              {accountEmail ? 'Account Profile' : 'B2B Customer Sign-In'}
            </h2>
          </div>

          <div className="p-3 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              Local account workspace preview. Connect to your production customer database or WooCommerce/CRM authentication when deployed.
            </span>
          </div>

          {accountEmail ? (
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 text-sm">
                <p className="text-xs text-slate-500">Signed in as</p>
                <p className="font-bold text-slate-900">{accountEmail}</p>
                {businessInput && (
                  <p className="text-xs text-slate-600 mt-1">Business: {businessInput}</p>
                )}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 rounded-md text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="buyer@restaurant.com"
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Name (Optional)
                </label>
                <input
                  type="text"
                  value={businessInput}
                  onChange={(e) => setBusinessInput(e.target.value)}
                  placeholder="Restaurant / Group Name"
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-sm font-bold rounded-md cursor-pointer"
              >
                Continue to Account Workspace
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Active Quote Cart Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ClipboardList className="w-6 h-6 text-[#E76127]" />
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Active Quote Cart ({totalCount} units across {items.length} SKUs)
                </h2>
                <p className="text-xs text-slate-500">
                  Review your pending items or submit your quote request.
                </p>
              </div>
            </div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14181F] text-white text-xs font-bold rounded-md hover:bg-slate-800 shrink-0"
            >
              Open Quote Cart <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Submitted Quotes History */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-extrabold text-slate-900 mb-3">
              Recent Quote Submissions
            </h2>
            {quoteHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                No quote requests have been submitted from this browser yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {quoteHistory.map((q) => (
                  <li key={q.submissionId} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{q.equipmentInterested || 'Equipment Quote'}</p>
                      <p className="text-slate-500">
                        {q.businessName} &bull; Ref: <span className="font-mono">{q.submissionId}</span>
                      </p>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {new Date(q.submittedAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
