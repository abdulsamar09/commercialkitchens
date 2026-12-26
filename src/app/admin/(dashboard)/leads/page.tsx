'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from 'lucide-react';

interface LeadRow {
  submissionId: string;
  submittedAt: string;
  type: 'quote' | 'financing' | 'contact';
  fullName: string;
  businessName?: string;
  email: string;
  phone?: string;
  equipmentSummary?: string;
  modelOrItem?: string;
  budget?: string;
  message?: string;
  sourcePage?: string;
  crmStatus: 'synced_monday' | 'queued_pending_credentials' | 'queued_after_error';
  mondayItemId?: string;
  error?: string;
  status: 'new' | 'contacted' | 'archived';
}

export default function AdminLeadsPage() {
  const [items, setItems] = useState<LeadRow[]>([]);
  const [counts, setCounts] = useState({ all: 0, quote: 0, financing: 0, contact: 0 });
  const [typeFilter, setTypeFilter] = useState<'all' | 'quote' | 'financing' | 'contact'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'contacted' | 'archived'>('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mondayReady, setMondayReady] = useState<boolean | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const loadLeads = useCallback(
    async (
      nextType = typeFilter,
      nextStatus = statusFilter,
      search = q,
      nextPage = page
    ) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (nextType !== 'all') params.set('type', nextType);
        if (nextStatus !== 'all') params.set('status', nextStatus);
        if (search.trim()) params.set('q', search.trim());
        params.set('page', String(nextPage));
        params.set('pageSize', '20');

        const [leadsRes, mondayRes] = await Promise.all([
          fetch(`/api/admin/leads?${params.toString()}`),
          fetch('/api/admin/monday-status'),
        ]);
        const data = await leadsRes.json();
        if (!leadsRes.ok) {
          setFeedback({ type: 'error', text: data.error || 'Failed to load leads.' });
          return;
        }
        setItems(data.items || []);
        setCounts(data.counts || { all: 0, quote: 0, financing: 0, contact: 0 });
        setTotalPages(data.totalPages || 1);
        setPage(data.page || 1);

        if (mondayRes.ok) {
          const mData = await mondayRes.json();
          setMondayReady(Boolean(mData.readyForLiveDelivery));
        }
      } catch {
        setFeedback({ type: 'error', text: 'Network error loading leads.' });
      } finally {
        setLoading(false);
      }
    },
    [typeFilter, statusFilter, q, page]
  );

  useEffect(() => {
    loadLeads('all', 'all', '', 1);
  }, [loadLeads]);

  const updateLeadStatus = async (submissionId: string, status: LeadRow['status']) => {
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update lead.' });
        return;
      }
      setFeedback({ type: 'success', text: `Lead ${submissionId} marked as ${status}.` });
      loadLeads(typeFilter, statusFilter, q, page);
    } catch {
      setFeedback({ type: 'error', text: 'Network error updating lead.' });
    }
  };

  const retryMondaySync = async (submissionId: string) => {
    setRetryingId(submissionId);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId, action: 'retry_monday' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Retry failed.' });
        return;
      }
      const item: LeadRow = data.item;
      setFeedback({
        type: item.crmStatus === 'synced_monday' ? 'success' : 'error',
        text:
          item.crmStatus === 'synced_monday'
            ? `Lead synced to Monday.com (Item #${item.mondayItemId}).`
            : item.error || 'Monday.com credentials are not configured yet.',
      });
      loadLeads(typeFilter, statusFilter, q, page);
    } catch {
      setFeedback({ type: 'error', text: 'Network error retrying Monday.com sync.' });
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Leads &amp; Monday.com CRM</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            All Quote, Financing, and Contact form submissions are stored persistently here.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-lg border text-xs font-bold bg-white border-slate-200 flex items-center gap-2 shrink-0">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              mondayReady ? 'bg-[#6FC030]' : 'bg-amber-400'
            }`}
          />
          <span>
            Monday.com CRM: {mondayReady ? 'Live Connected' : 'Queued (Pending Credentials)'}
          </span>
        </div>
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

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'quote', label: `Quotes (${counts.quote})` },
              { key: 'financing', label: `Financing (${counts.financing})` },
              { key: 'contact', label: `Contact (${counts.contact})` },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTypeFilter(t.key);
                loadLeads(t.key, statusFilter, q, 1);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                typeFilter === t.key
                  ? 'bg-[#14181F] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              const s = e.target.value as typeof statusFilter;
              setStatusFilter(s);
              loadLeads(typeFilter, s, q, 1);
            }}
            className="h-8 px-2.5 text-xs border border-slate-300 rounded-md bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="archived">Archived</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadLeads(typeFilter, statusFilter, q, 1);
            }}
            className="flex flex-1 sm:flex-initial"
          >
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, equipment..."
              className="h-8 flex-1 sm:w-52 px-2.5 text-xs border border-slate-300 rounded-l-md min-w-0"
            />
            <button
              type="submit"
              className="h-8 px-3 bg-[#E76127] text-white rounded-r-md cursor-pointer shrink-0"
              aria-label="Search leads"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading leads...</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No customer leads found for this filter.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((l) => (
                <div key={l.submissionId} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                      {l.type}
                    </span>
                    {l.crmStatus === 'synced_monday' ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#F0FAE8] text-[#2F6C09] text-[10px] font-bold">
                        Synced #{l.mondayItemId}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                        {l.crmStatus === 'queued_after_error' ? 'Sync Error' : 'Queued'}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{l.fullName}</p>
                    <p className="text-[11px] text-slate-500">
                      {l.businessName ? `${l.businessName} • ` : ''}
                      {l.email}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(l.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  {l.equipmentSummary && (
                    <p className="text-slate-700 line-clamp-2">{l.equipmentSummary}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={l.status}
                      onChange={(e) =>
                        updateLeadStatus(l.submissionId, e.target.value as LeadRow['status'])
                      }
                      className="h-9 px-2.5 text-xs border border-slate-300 rounded-md bg-white"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedLead(l)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                    {l.crmStatus !== 'synced_monday' && (
                      <button
                        type="button"
                        disabled={retryingId === l.submissionId}
                        onClick={() => retryMondaySync(l.submissionId)}
                        className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 border border-[#E76127]/40 bg-[#FFF3ED] text-[#E76127] rounded-md font-semibold hover:bg-[#FFE6DA] cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            retryingId === l.submissionId ? 'animate-spin' : ''
                          }`}
                        />
                        Retry Sync
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Date / Type</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Equipment / Topic</th>
                    <th className="px-4 py-3">Monday CRM</th>
                    <th className="px-4 py-3">Lead Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((l) => (
                    <tr key={l.submissionId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                          {l.type}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {new Date(l.submittedAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{l.fullName}</div>
                        {l.businessName && (
                          <div className="text-[11px] text-slate-600">{l.businessName}</div>
                        )}
                        <div className="text-[11px] text-slate-500">{l.email}</div>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <div className="text-slate-800 line-clamp-2">
                          {l.equipmentSummary || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {l.crmStatus === 'synced_monday' ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#F0FAE8] text-[#2F6C09] text-[10px] font-bold">
                            Synced #{l.mondayItemId}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                            {l.crmStatus === 'queued_after_error' ? 'Sync Error' : 'Queued'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <select
                          value={l.status}
                          onChange={(e) =>
                            updateLeadStatus(l.submissionId, e.target.value as LeadRow['status'])
                          }
                          className="h-7 px-2 text-xs border border-slate-300 rounded bg-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedLead(l)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded text-slate-700 hover:border-[#E76127] hover:text-[#E76127] cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                        {l.crmStatus !== 'synced_monday' && (
                          <button
                            type="button"
                            disabled={retryingId === l.submissionId}
                            onClick={() => retryMondaySync(l.submissionId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E76127]/40 bg-[#FFF3ED] text-[#E76127] rounded font-semibold hover:bg-[#FFE6DA] cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${
                                retryingId === l.submissionId ? 'animate-spin' : ''
                              }`}
                            />
                            Retry Sync
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => loadLeads(typeFilter, statusFilter, q, page - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => loadLeads(typeFilter, statusFilter, q, page + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSelectedLead(null)} />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#E76127]">
                  {selectedLead.type} &bull; {selectedLead.submissionId}
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  {selectedLead.fullName}
                </h3>
              </div>
              <button type="button" onClick={() => setSelectedLead(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <dl className="space-y-2">
              <div>
                <dt className="font-bold text-slate-500">Email / Phone</dt>
                <dd className="text-slate-900">
                  {selectedLead.email} {selectedLead.phone ? `• ${selectedLead.phone}` : ''}
                </dd>
              </div>
              {selectedLead.businessName && (
                <div>
                  <dt className="font-bold text-slate-500">Business</dt>
                  <dd className="text-slate-900">{selectedLead.businessName}</dd>
                </div>
              )}
              {selectedLead.equipmentSummary && (
                <div>
                  <dt className="font-bold text-slate-500">Equipment / Topic</dt>
                  <dd className="text-slate-900 whitespace-pre-wrap">{selectedLead.equipmentSummary}</dd>
                </div>
              )}
              {selectedLead.message && (
                <div>
                  <dt className="font-bold text-slate-500">Message / Notes</dt>
                  <dd className="text-slate-900 whitespace-pre-wrap bg-slate-50 p-3 rounded border border-slate-200 mt-1">
                    {selectedLead.message}
                  </dd>
                </div>
              )}
              {selectedLead.error && (
                <div>
                  <dt className="font-bold text-red-600">Last CRM Error</dt>
                  <dd className="text-red-700">{selectedLead.error}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
