'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface BannerItem {
  id: string;
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  href: string;
  active: boolean;
  sortOrder: number;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: '',
    desktopSrc: '',
    mobileSrc: '',
    alt: '',
    href: '/shop',
    sortOrder: '1',
    active: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<BannerItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hero-banners?includeInactive=true');
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to load banners.' });
        return;
      }
      setBanners(data.banners || []);
    } catch {
      setFeedback({ type: 'error', text: 'Network error loading banners.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      id: '',
      desktopSrc: '',
      mobileSrc: '',
      alt: '',
      href: '/shop',
      sortOrder: String(banners.length + 1),
      active: true,
    });
    setFormOpen(true);
  };

  const openEdit = (b: BannerItem) => {
    setEditingId(b.id);
    setForm({
      id: b.id,
      desktopSrc: b.desktopSrc,
      mobileSrc: b.mobileSrc,
      alt: b.alt,
      href: b.href,
      sortOrder: String(b.sortOrder),
      active: b.active,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/hero-banners', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : form.id.trim() ? { id: form.id.trim() } : {}),
          desktopSrc: form.desktopSrc.trim(),
          mobileSrc: form.mobileSrc.trim(),
          alt: form.alt.trim(),
          href: form.href.trim(),
          sortOrder: Number(form.sortOrder) || 1,
          active: form.active,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not save banner.' });
        return;
      }
      setFormOpen(false);
      setFeedback({ type: 'success', text: 'Hero banner saved.' });
      loadBanners();
    } catch {
      setFeedback({ type: 'error', text: 'Network error saving banner.' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/hero-banners?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: 'error', text: data.error || 'Failed to delete banner.' });
      } else {
        setFeedback({ type: 'success', text: `Deleted banner "${deleteTarget.alt}".` });
        loadBanners();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error deleting banner.' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Homepage Hero Banners</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage desktop and mobile homepage slider slides, target links, and display order.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Banner Slide
        </button>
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

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
          Loading hero banners...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-slate-100 border-b border-slate-200 flex items-center justify-center overflow-hidden">
                  <img src={b.desktopSrc} alt={b.alt} className="w-full h-full object-cover" />
                </div>
                <div className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">Order #{b.sortOrder}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        b.active
                          ? 'bg-[#F0FAE8] text-[#2F6C09]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {b.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">{b.alt}</p>
                  <p className="text-slate-500 truncate">Link: {b.href}</p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 rounded font-semibold text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(b)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-red-200 rounded font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setFormOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Hero Banner' : 'Add Hero Banner'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title / Alt Text *</label>
                <input
                  type="text"
                  required
                  value={form.alt}
                  onChange={(e) => setForm({ ...form, alt: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Desktop Image URL *</label>
                <input
                  type="text"
                  required
                  value={form.desktopSrc}
                  onChange={(e) => setForm({ ...form, desktopSrc: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mobile Image URL *</label>
                <input
                  type="text"
                  required
                  value={form.mobileSrc}
                  onChange={(e) => setForm({ ...form, mobileSrc: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Link (href) *</label>
                  <input
                    type="text"
                    required
                    value={form.href}
                    onChange={(e) => setForm({ ...form, href: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sort Order *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="rounded border-slate-300 text-[#E76127]"
                />
                <span className="font-semibold text-slate-800">Active on Homepage</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-md font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#E76127] hover:bg-[#CF4F19] text-white rounded-md font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Hero Banner"
        message={`Remove banner "${deleteTarget?.alt}" from the homepage slider?`}
        confirmLabel="Delete Banner"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
