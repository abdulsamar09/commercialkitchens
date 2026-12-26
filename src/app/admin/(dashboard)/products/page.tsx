'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface AdminProductRow {
  id: string;
  title: string;
  manufacturer: string;
  model: string | null;
  category: string;
  subcategory: string;
  description: string;
  size: string | null;
  powerRequirements: string | null;
  imageUrl: string | null;
  authorizedPricing: { priceCad: number; updatedAt: string } | null;
}

interface OverrideRow {
  id: string;
  action: 'upsert' | 'delete';
  title?: string;
  manufacturer?: string;
  model?: string;
  category?: string;
  subcategory?: string;
  priceCad?: number | null;
  description?: string;
  size?: string | null;
  powerRequirements?: string | null;
  imageUrl?: string | null;
  updatedAt: string;
}

export default function AdminProductsPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [items, setItems] = useState<AdminProductRow[]>([]);
  const [overrides, setOverrides] = useState<OverrideRow[]>([]);
  const [tab, setTab] = useState<'catalog' | 'overrides'>('catalog');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: '',
    title: '',
    manufacturer: '',
    model: '',
    category: '',
    subcategory: '',
    priceCad: '',
    description: '',
    size: '',
    powerRequirements: '',
    imageUrl: '',
  });

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async (search: string, nextPage: number) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/products?q=${encodeURIComponent(search)}&page=${nextPage}&pageSize=15`
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to load products.' });
        return;
      }
      setItems(data.items || []);
      setOverrides(data.overrides || []);
      setTotalCatalog(data.totalCatalog || 0);
      setTotalPages(data.totalPages || 1);
      setPage(data.page || 1);
    } catch {
      setFeedback({ type: 'error', text: 'Network error loading products.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts('', 1);
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      id: '',
      title: '',
      manufacturer: '',
      model: '',
      category: '',
      subcategory: '',
      priceCad: '',
      description: '',
      size: '',
      powerRequirements: '',
      imageUrl: '',
    });
    setFormOpen(true);
  };

  const openEdit = (p: AdminProductRow) => {
    const existingOv = overrides.find((o) => o.id === p.id && o.action === 'upsert');
    setEditingId(p.id);
    setForm({
      id: p.id,
      title: existingOv?.title || p.title,
      manufacturer: existingOv?.manufacturer || p.manufacturer,
      model: existingOv?.model || p.model || '',
      category: existingOv?.category || p.category,
      subcategory: existingOv?.subcategory || p.subcategory,
      priceCad:
        p.authorizedPricing?.priceCad !== undefined
          ? String(p.authorizedPricing.priceCad)
          : '',
      description: existingOv?.description || p.description || '',
      size: existingOv?.size ?? p.size ?? '',
      powerRequirements: existingOv?.powerRequirements ?? p.powerRequirements ?? '',
      imageUrl: existingOv?.imageUrl ?? p.imageUrl ?? '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = {
        ...(form.id.trim() ? { id: form.id.trim() } : {}),
        title: form.title.trim(),
        manufacturer: form.manufacturer.trim(),
        model: form.model.trim() || undefined,
        category: form.category.trim(),
        subcategory: form.subcategory.trim() || undefined,
        description: form.description.trim() || undefined,
        size: form.size.trim() || null,
        powerRequirements: form.powerRequirements.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
      };
      if (form.priceCad.trim() !== '') {
        const parsedPrice = Number(form.priceCad);
        if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
          setFeedback({ type: 'error', text: 'CAD Price must be a valid non-negative number.' });
          setSaving(false);
          return;
        }
        payload.priceCad = parsedPrice;
      }

      const url = editingId
        ? `/api/admin/products/${encodeURIComponent(editingId)}`
        : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not save product.' });
        return;
      }
      setFormOpen(false);
      setFeedback({
        type: 'success',
        text: editingId ? `Product "${editingId}" updated.` : 'New product saved.',
      });
      loadProducts(q, page);
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving product.' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not archive product.' });
      } else {
        setFeedback({
          type: 'success',
          text: `Product "${deleteTarget.id}" archived in overrides.`,
        });
        loadProducts(q, page);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while archiving product.' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Product Management</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Search the approved catalog, create new managed products, or edit product overrides.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Product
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

      {/* Tabs + Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-3.5 py-2 text-xs font-bold rounded-md cursor-pointer ${
              tab === 'catalog'
                ? 'bg-[#14181F] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Catalog ({totalCatalog.toLocaleString()})
          </button>
          <button
            type="button"
            onClick={() => setTab('overrides')}
            className={`px-3.5 py-2 text-xs font-bold rounded-md cursor-pointer ${
              tab === 'overrides'
                ? 'bg-[#14181F] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Managed Overrides ({overrides.length})
          </button>
        </div>

        {tab === 'catalog' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadProducts(q, 1);
            }}
            className="flex w-full sm:w-80"
          >
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, model, item #, brand..."
              className="flex-1 h-9 px-3 text-xs border border-slate-300 rounded-l-md focus:outline-none focus:border-[#E76127]"
            />
            <button
              type="submit"
              className="h-9 px-3.5 bg-[#E76127] text-white rounded-r-md cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* Table (Desktop/Tablet) + Cards (Mobile) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading products...</div>
        ) : tab === 'catalog' ? (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((p) => (
                <div key={p.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      #{p.id} {p.model ? `• ${p.model}` : ''}
                    </span>
                    {p.authorizedPricing ? (
                      <span className="font-bold text-[#2F6C09] tabular-nums shrink-0">
                        ${p.authorizedPricing.priceCad.toFixed(2)} CAD
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 shrink-0">Price not set</span>
                    )}
                  </div>
                  <p className="font-bold text-slate-900 text-sm leading-snug">{p.title}</p>
                  <p className="text-[11px] text-slate-600">
                    {p.manufacturer} &bull; {p.category}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id: p.id, title: p.title })}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-red-200 rounded-md font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Archive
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
                    <th className="px-4 py-3">ID / Model</th>
                    <th className="px-4 py-3">Product Title</th>
                    <th className="px-4 py-3">Brand</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">CAD Price</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                        <div>{p.id}</div>
                        {p.model && <div className="text-[10px] text-slate-400">{p.model}</div>}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs">{p.title}</td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{p.manufacturer}</td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{p.category}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        {p.authorizedPricing ? (
                          <span className="font-bold text-[#2F6C09]">
                            ${p.authorizedPricing.priceCad.toFixed(2)} CAD
                          </span>
                        ) : (
                          <span className="text-slate-400">Not set</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 rounded text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: p.id, title: p.title })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-200 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Archive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : overrides.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No managed product overrides created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overrides.map((ov) => (
                  <tr key={ov.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold">{ov.id}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ov.action === 'delete'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-[#F0FAE8] text-[#2F6C09]'
                        }`}
                      >
                        {ov.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-800">{ov.title || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(ov.updatedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: ov.id, title: ov.title || ov.id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-200 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'catalog' && totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => loadProducts(q, page - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => loadProducts(q, page + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setFormOpen(false)} />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingId ? `Edit Product (${editingId})` : 'Add New Managed Product'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Product ID / Item #</label>
                  <input
                    type="text"
                    disabled={Boolean(editingId)}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="Auto-generated if blank"
                    className="w-full h-9 px-3 border border-slate-300 rounded-md disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Authorized CAD Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.priceCad}
                    onChange={(e) => setForm({ ...form, priceCad: e.target.value })}
                    placeholder="Optional (e.g. 1295.00)"
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Manufacturer *</label>
                  <input
                    type="text"
                    required
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Model #</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subcategory</label>
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Size / Dimensions</label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Power Requirements</label>
                  <input
                    type="text"
                    value={form.powerRequirements}
                    onChange={(e) => setForm({ ...form, powerRequirements: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-md"
                />
              </div>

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
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Archive Product"
        message={`Are you sure you want to archive product "${deleteTarget?.title}" (${deleteTarget?.id})? The base catalog.json file remains untouched.`}
        confirmLabel="Archive Product"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
