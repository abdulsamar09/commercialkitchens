'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Landmark } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

interface FinancingRequestFormProps {
  prefillEquipment?: string;
  prefillModelOrItem?: string;
}

export function FinancingRequestForm({
  prefillEquipment = '',
  prefillModelOrItem = '',
}: FinancingRequestFormProps) {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [equipmentInterested, setEquipmentInterested] = useState(prefillEquipment);
  const [modelOrItem, setModelOrItem] = useState(prefillModelOrItem);
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [preferredTermYears, setPreferredTermYears] = useState('Up to 5 years');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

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

    try {
      const res = await fetch('/api/financing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          phone,
          equipmentInterested,
          modelOrItem,
          estimatedBudget,
          preferredTermYears,
          message,
          sourcePage: '/financing',
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Please check the required fields and try again.');
        return;
      }
      setSuccessData({ submissionId: json.submissionId, message: json.message });
      setMessage('');
    } catch {
      setErrorMsg('Network error submitting financing inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="p-6 rounded-lg bg-[#F0FAE8] border border-[#6FC030] space-y-2">
        <div className="flex items-center gap-2 text-[#2F6C09] font-extrabold text-base">
          <CheckCircle2 className="w-5 h-5" />
          <span>Financing Inquiry Submitted</span>
        </div>
        <p className="text-sm text-slate-700">{successData.message}</p>
        <p className="text-xs font-mono text-slate-600">
          Reference ID: <strong>{successData.submissionId}</strong>
        </p>
        <p className="text-xs text-slate-500">{SITE_CONFIG.financing.disclaimer}</p>
        <button
          type="button"
          onClick={() => setSuccessData(null)}
          className="mt-2 inline-block text-xs font-bold text-[#E76127] hover:underline cursor-pointer"
        >
          Submit Another Financing Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            Business Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Restaurant or business entity"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email <span className="text-red-500">*</span>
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
            Phone <span className="text-red-500">*</span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Equipment Interested In <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={equipmentInterested}
            onChange={(e) => setEquipmentInterested(e.target.value)}
            placeholder="e.g., Commercial Combi Oven, Pizza Oven"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Product Model / Item Number
          </label>
          <input
            type="text"
            value={modelOrItem}
            onChange={(e) => setModelOrItem(e.target.value)}
            placeholder="Optional model or item #"
            className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Estimated Equipment Budget (CAD, Optional)
          </label>
          <input
            type="text"
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            placeholder="e.g., $15,000 – $30,000 CAD"
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Preferred Term Option
          </label>
          <select
            value={preferredTermYears}
            onChange={(e) => setPreferredTermYears(e.target.value)}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          >
            <option value="Up to 2 years">Up to 2 years</option>
            <option value="Up to 3 years">Up to 3 years</option>
            <option value="Up to 5 years">Up to 5 years</option>
            <option value="Discuss with sales team">Discuss with sales team</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Additional Message
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share business time-in-operation, target installation date, or equipment package notes..."
          className="w-full p-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
        />
      </div>

      <p className="text-xs text-slate-500">{SITE_CONFIG.financing.disclaimer}</p>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E76127] hover:bg-[#CF4F19] disabled:opacity-60 text-white text-sm font-bold rounded-md transition-colors cursor-pointer"
      >
        <Landmark className="w-4 h-4" />
        <span>{submitting ? 'Submitting Inquiry...' : 'Submit Financing Request'}</span>
      </button>
    </form>
  );
}
