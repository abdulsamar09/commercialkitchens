'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  DollarSign,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface PricingRecord {
  productId: string;
  priceCad: number;
  currency: 'CAD';
  notes?: string;
  updatedAt: string;
  updatedByKeyId?: string;
}

export default function AdminPricingPage() {
  const [items, setItems] = useState<PricingRecord[]>([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [productId, setProductId] = useState('');
  const [priceCad, setPriceCad] = useState('');
  const [notes, setNotes] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPricing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/pricing');
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to load pricing.' });
        return;
      }
      setItems(data.items || []);
    } catch {
      setFeedback({ type: 'error', text: 'Network error loading pricing.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const num = Number(priceCad);
    if (Number.isNaN(num) || num < 0) {
      setFeedback({ type: 'error', text: 'Enter a valid non-negative CAD price.' });
      setSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: productId.trim(),
          priceCad: num,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to save pricing.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `CAD price saved for Product #${productId.trim()}.`,
      });
      setProductId('');
      setPriceCad('');
      setNotes('');
      loadPricing();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving pricing.' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pricing?productId=${encodeURIComponent(deleteTarget)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: 'error', text: data.error || 'Could not remove pricing.' });
      } else {
        setFeedback({ type: 'success', text: `Removed CAD price for Product #${deleteTarget}.` });
        loadPricing();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while removing pricing.' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const visible = items.filter((i) =>
    `${i.productId} ${i.notes || ''}`.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Authorized CAD Pricing</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage internal CAD pricing records. Public product pages never display pricing.
        </p>
      </div>

      <div className="p-3.5 rounded-lg bg-[#F0FAE8] border border-[#CBEB8E] text-xs text-[#2F6C09] flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          <strong>Quote-First Isolation Active:</strong> Prices managed here are accessible only through authenticated admin APIs.
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-[#F0FAE8] border-[#CBEB8E] text-[#2F6C09]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Set / Update Price Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs"
      >
        <div className="sm:col-span-3">
          <label className="block font-bold text-slate-700 mb-1">Product ID / Item # *</label>
          <input
            type="text"
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="e.g. 13152"
            className="w-full h-9 px-3 border border-slate-300 rounded-md"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block font-bold text-slate-700 mb-1">Price (CAD) *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={priceCad}
            onChange={(e) => setPriceCad(e.target.value)}
            placeholder="e.g. 1295.00"
            className="w-full h-9 px-3 border border-slate-300 rounded-md"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block font-bold text-slate-700 mb-1">Notes (Optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Dealer price note"
            className="w-full h-9 px-3 border border-slate-300 rounded-md"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full h-9 bg-[#E76127] hover:bg-[#CF4F19] text-white font-bold rounded-md inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <DollarSign className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Price'}
          </button>
        </div>
      </form>

      {/* Filter & List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-700">
            Pricing Records ({visible.length})
          </span>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter by Product ID or note..."
              className="w-full h-8 pl-8 pr-3 text-xs border border-slate-300 rounded-md"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading pricing records...</div>
        ) : visible.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No authorized pricing records found.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {visible.map((rec) => (
                <div key={rec.productId} className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">#{rec.productId}</span>
                    <span className="font-bold text-[#2F6C09] tabular-nums">
                      ${rec.priceCad.toFixed(2)} {rec.currency}
                    </span>
                  </div>
                  {rec.notes && <p className="text-slate-600">{rec.notes}</p>}
                  <p className="text-[11px] text-slate-400">
                    Updated {new Date(rec.updatedAt).toLocaleString()}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProductId(rec.productId);
                        setPriceCad(String(rec.priceCad));
                        setNotes(rec.notes || '');
                      }}
                      className="min-h-[38px] px-3 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(rec.productId)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-1.5 border border-red-200 rounded-md font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Product ID</th>
                    <th className="px-4 py-3">CAD Price</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((rec) => (
                    <tr key={rec.productId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">
                        {rec.productId}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#2F6C09] tabular-nums">
                        ${rec.priceCad.toFixed(2)} {rec.currency}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{rec.notes || '—'}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(rec.updatedAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setProductId(rec.productId);
                            setPriceCad(String(rec.priceCad));
                            setNotes(rec.notes || '');
                          }}
                          className="px-2.5 py-1 border border-slate-300 rounded text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rec.productId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-200 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Pricing Record"
        message={`Remove the authorized CAD price for Product #${deleteTarget}?`}
        confirmLabel="Delete Price"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
