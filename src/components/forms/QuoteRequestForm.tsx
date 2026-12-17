'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useQuoteCart } from '@/context/QuoteCartContext';

interface QuoteRequestFormProps {
  prefillEquipment?: string;
  prefillModelOrItem?: string;
  sourcePage?: string;
  includeCartItems?: boolean;
  compact?: boolean;
}

export function QuoteRequestForm({
  prefillEquipment = '',
  prefillModelOrItem = '',
  sourcePage = '/request-a-quote',
  includeCartItems = false,
  compact = false,
}: QuoteRequestFormProps) {
  const { items, clearCart } = useQuoteCart();

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [equipmentInterested, setEquipmentInterested] = useState(prefillEquipment);
  const [modelOrItem, setModelOrItem] = useState(prefillModelOrItem);
  const [quantity, setQuantity] = useState(1);
  const [requestFinancingInfo, setRequestFinancingInfo] = useState(false);
  const [requestWarrantyInfo, setRequestWarrantyInfo] = useState(false);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ submissionId: string; message: string } | null>(
    null
  );

  useEffect(() => {
    if (prefillEquipment) setEquipmentInterested(prefillEquipment);
    if (prefillModelOrItem) setModelOrItem(prefillModelOrItem);
  }, [prefillEquipment, prefillModelOrItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessData(null);

    const payloadItems = includeCartItems
      ? items.map((it) => ({
          id: it.id,
          title: it.title,
          manufacturer: it.manufacturer,
          model: it.model,
          itemNumber: it.itemNumber,
          quantity: it.quantity,
        }))
      : [];

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          phone,
          equipmentInterested,
          modelOrItem,
          quantity,
          requestFinancingInfo,
          requestWarrantyInfo,
          items: payloadItems,
          message,
          sourcePage,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Please verify all required fields and try again.');
        return;
      }

      // Store local quote history for My Account page
      try {
        const historyRaw = localStorage.getItem('ck_account_quotes_v1');
        const history = historyRaw ? JSON.parse(historyRaw) : [];
        history.unshift({
          submissionId: json.submissionId,
          submittedAt: new Date().toISOString(),
          equipmentInterested:
            payloadItems.length > 0
              ? `${payloadItems.length} item(s) from Quote Cart`
              : equipmentInterested,
          modelOrItem,
          businessName,
          crmStatus: json.crmStatus,
        });
        localStorage.setItem('ck_account_quotes_v1', JSON.stringify(history.slice(0, 25)));
      } catch {
        // Ignore storage error
      }

      if (includeCartItems && items.length > 0) {
        clearCart();
      }
      setSuccessData({ submissionId: json.submissionId, message: json.message });
      setMessage('');
    } catch {
      setErrorMsg('Network error submitting your quote request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="p-6 rounded-lg bg-[#F0FAE8] border border-[#6FC030] text-slate-900 space-y-2">
        <div className="flex items-center gap-2 text-[#2F6C09] font-extrabold text-base">
          <CheckCircle2 className="w-5 h-5" />
          <span>Quote Request Received</span>
        </div>
        <p className="text-sm text-slate-700">{successData.message}</p>
        <p className="text-xs font-mono text-slate-600">
          Reference ID: <strong>{successData.submissionId}</strong>
        </p>
        <button
          type="button"
          onClick={() => setSuccessData(null)}
          className="mt-2 inline-block text-xs font-bold text-[#E76127] hover:underline cursor-pointer"
        >
          Submit Another Quote Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {errorMsg && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Business / Restaurant Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Company or restaurant name"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@business.com"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(555) 123-4567"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
      </div>

      {(!includeCartItems || items.length === 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Equipment Interested In
            </label>
            <input
              type="text"
              value={equipmentInterested}
              onChange={(e) => setEquipmentInterested(e.target.value)}
              placeholder="e.g., Unox Combi Oven, Commercial Dishwasher"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Model / Item Number
            </label>
            <input
              type="text"
              value={modelOrItem}
              onChange={(e) => setModelOrItem(e.target.value)}
              placeholder="e.g., XADA-06FS-GXLS-ET"
              className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Qty</label>
            <input
              type="number"
              min={1}
              max={999}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-5 pt-1">
        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={requestFinancingInfo}
            onChange={(e) => setRequestFinancingInfo(e.target.checked)}
            className="rounded border-slate-300 text-[#E76127]"
          />
          <span>Include commercial financing options (up to 5 years)</span>
        </label>
        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={requestWarrantyInfo}
            onChange={(e) => setRequestWarrantyInfo(e.target.checked)}
            className="rounded border-slate-300 text-[#E76127]"
          />
          <span>Include CPS Extended Warranty information (up to 5 years)</span>
        </label>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Additional Project Details / Delivery Zip Code
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your kitchen timeline, utility requirements (NG/LP/electric), or delivery dock/liftgate needs..."
          className="w-full p-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E76127] hover:bg-[#CF4F19] disabled:opacity-60 text-white text-sm font-bold rounded-md transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Submitting Quote Request...' : 'Submit Quote Request'}</span>
      </button>
    </form>
  );
}
