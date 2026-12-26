'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface UsedItem {
  id: string;
  title: string;
  manufacturer: string;
  model: string;
  category: string;
  condition: 'Used - Good' | 'Used - Fair' | 'Refurbished' | 'Open-Box';
  priceCad: number | null;
  description: string;
  size?: string | null;
  powerRequirements?: string | null;
  imageUrl?: string | null;
  location: string;
  active: boolean;
  updatedAt: string;
}

export default function AdminUsedEquipmentPage() {
  const [items, setItems] = useState<UsedItem[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    id: '',
    title: '',
    manufacturer: '',
    model: '',
    category: 'Cooking Equipment',
    condition: 'Used - Good' as UsedItem['condition'],
    priceCad: '',
    description: '',
    size: '',
    powerRequirements: '',
    imageUrl: '',
    location: 'Regina, Saskatchewan',
    active: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<UsedItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/used-equipment?includeInactive=true');
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to load used equipment.' });
        return;
      }
      setItems(data.items || []);
    } catch {
      setFeedback({ type: 'error', text: 'Network error loading used equipment.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      id: '',
      title: '',
      manufacturer: '',
      model: '',
      category: 'Cooking Equipment',
      condition: 'Used - Good',
      priceCad: '',
      description: '',
      size: '',
      powerRequirements: '',
      imageUrl: '',
      location: 'Regina, Saskatchewan',
      active: true,
    });
    setFormOpen(true);
  };

  const openEdit = (item: UsedItem) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      title: item.title,
      manufacturer: item.manufacturer,
      model: item.model,
      category: item.category,
      condition: item.condition,
      priceCad: item.priceCad !== null ? String(item.priceCad) : '',
      description: item.description,
      size: item.size || '',
      powerRequirements: item.powerRequirements || '',
      imageUrl: item.imageUrl || '',
      location: item.location,
      active: item.active,
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/used-equipment/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Image upload failed.' });
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.imageUrl }));
      setFeedback({ type: 'success', text: 'Image uploaded successfully.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error uploading image.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const parsedPrice =
        form.priceCad.trim() === '' ? null : Number(form.priceCad);
      if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
        setFeedback({ type: 'error', text: 'CAD Price must be blank or a valid non-negative number.' });
        setSaving(false);
        return;
      }

      const payload = {
        ...(form.id.trim() && !editingId ? { id: form.id.trim() } : {}),
        title: form.title.trim(),
        manufacturer: form.manufacturer.trim(),
        model: form.model.trim(),
        category: form.category.trim(),
        condition: form.condition,
        priceCad: parsedPrice,
        description: form.description.trim(),
        size: form.size.trim() || null,
        powerRequirements: form.powerRequirements.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        location: form.location.trim(),
        active: form.active,
      };

      const url = editingId
        ? `/api/used-equipment/${encodeURIComponent(editingId)}`
        : '/api/used-equipment';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to save listing.' });
        return;
      }
      setFormOpen(false);
      setFeedback({
        type: 'success',
        text: editingId ? 'Used equipment listing updated.' : 'Used equipment listing created.',
      });
      loadItems();
    } catch {
      setFeedback({ type: 'error', text: 'Network error saving listing.' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/used-equipment/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: 'error', text: data.error || 'Could not delete listing.' });
      } else {
        setFeedback({ type: 'success', text: `Deleted "${deleteTarget.title}".` });
        loadItems();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error deleting listing.' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const visible = items.filter((i) =>
    `${i.title} ${i.manufacturer} ${i.model} ${i.location}`
      .toLowerCase()
      .includes(q.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Used Equipment Management</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Add, edit, upload photos for, or remove pre-owned listings on `/used-equipment`.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E76127] hover:bg-[#CF4F19] text-white text-xs font-bold rounded-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Used Listing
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

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-700">
            Used Listings ({visible.length})
          </span>
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, brand, model, location..."
              className="w-full h-8 pl-8 pr-3 text-xs border border-slate-300 rounded-md"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading used equipment...</div>
        ) : visible.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No used equipment listings found.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {visible.map((item) => (
                <div key={item.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-slate-100 rounded border border-slate-200 shrink-0 flex items-center justify-center overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[9px] text-slate-400">NO IMG</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#E76127]">
                          {item.condition}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            item.active
                              ? 'bg-[#F0FAE8] text-[#2F6C09]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.active ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{item.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.manufacturer} &bull; {item.model} &bull; {item.location}
                      </p>
                      <p className="font-bold text-slate-900 mt-1 tabular-nums">
                        {item.priceCad !== null ? `$${item.priceCad.toFixed(2)} CAD` : 'Call for Quote'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-red-200 rounded-md font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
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
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Price (CAD)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded border border-slate-200 shrink-0 flex items-center justify-center overflow-hidden">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.title} className="w-full h-full object-contain" />
                            ) : (
                              <span className="text-[9px] text-slate-400">NO IMG</span>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{item.title}</div>
                            <div className="text-[11px] text-slate-500">
                              {item.manufacturer} &bull; {item.model}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{item.condition}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{item.location}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold tabular-nums">
                        {item.priceCad !== null ? `$${item.priceCad.toFixed(2)}` : 'Call for Quote'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            item.active
                              ? 'bg-[#F0FAE8] text-[#2F6C09]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 rounded text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-200 rounded text-red-600 hover:bg-red-50 cursor-pointer"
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

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setFormOpen(false)} />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Used Equipment' : 'Add Used Equipment'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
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
                  <label className="block font-bold text-slate-700 mb-1">Model *</label>
                  <input
                    type="text"
                    required
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="block font-bold text-slate-700 mb-1">Condition *</label>
                  <select
                    value={form.condition}
                    onChange={(e) =>
                      setForm({ ...form, condition: e.target.value as UsedItem['condition'] })
                    }
                    className="w-full h-9 px-2.5 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="Used - Good">Used - Good</option>
                    <option value="Used - Fair">Used - Fair</option>
                    <option value="Refurbished">Refurbished</option>
                    <option value="Open-Box">Open-Box</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (CAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.priceCad}
                    onChange={(e) => setForm({ ...form, priceCad: e.target.value })}
                    placeholder="Blank = Call for Quote"
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Power / Size (Optional)</label>
                  <input
                    type="text"
                    value={form.powerRequirements}
                    onChange={(e) => setForm({ ...form, powerRequirements: e.target.value })}
                    placeholder="e.g. 120V"
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              {/* Image Upload + URL */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <label className="block font-bold text-slate-700">Equipment Photo</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#14181F] hover:bg-[#E76127] text-white font-bold rounded-md cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Or paste image URL"
                    className="flex-1 min-w-[180px] h-9 px-3 border border-slate-300 rounded-md bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-md"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="rounded border-slate-300 text-[#E76127]"
                />
                <span className="font-semibold text-slate-800">
                  Publish listing on public Used Equipment page
                </span>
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
                  disabled={saving || uploading}
                  className="px-5 py-2 bg-[#E76127] hover:bg-[#CF4F19] text-white rounded-md font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Used Equipment Listing"
        message={`Permanently remove "${deleteTarget?.title}" from Used Equipment?`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
