'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';

export function ContactForm() {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Equipment Inquiry');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ submissionId: string; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessData(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          phone,
          topic,
          message,
          sourcePage: '/contact',
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Please check the highlighted fields.');
        return;
      }
      setSuccessData({ submissionId: json.submissionId, message: json.message });
      setMessage('');
    } catch {
      setErrorMsg('Network error submitting inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="p-6 rounded-lg bg-[#F0FAE8] border border-[#6FC030] space-y-2">
        <div className="flex items-center gap-2 text-[#2F6C09] font-extrabold text-base">
          <CheckCircle2 className="w-5 h-5" />
          <span>Message Received</span>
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
          Send Another Message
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
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Business Name
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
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
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Phone (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Topic</label>
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
        >
          <option value="General Equipment Inquiry">General Equipment Inquiry</option>
          <option value="Commercial Kitchen Project">Commercial Kitchen Project</option>
          <option value="Financing Question">Financing Question</option>
          <option value="CPS Extended Warranty">CPS Extended Warranty</option>
          <option value="Freight & Delivery">Freight &amp; Delivery</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our commercial equipment specialists assist you?"
          className="w-full p-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#E76127]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E76127] hover:bg-[#CF4F19] disabled:opacity-60 text-white text-sm font-bold rounded-md transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Sending...' : 'Send Message'}</span>
      </button>
    </form>
  );
}
