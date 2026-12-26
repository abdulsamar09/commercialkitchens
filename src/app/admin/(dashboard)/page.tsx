import Link from 'next/link';
import {
  Package,
  DollarSign,
  Tag,
  Image as ImageIcon,
  Inbox,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { getCatalogMeta } from '@/lib/catalog';
import {
  getHeroBanners,
  getLeads,
  getProductOverrides,
  getProductPricing,
  getStorageBackendInfo,
  getUsedEquipment,
} from '@/lib/managed-store';
import { getAuditLogs } from '@/lib/api-security';
import { getMondayConfig } from '@/config/monday';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const meta = getCatalogMeta();
  const [overrides, pricing, usedItems, banners, leads, auditLogs] = await Promise.all([
    getProductOverrides(),
    getProductPricing(),
    getUsedEquipment(),
    getHeroBanners(),
    getLeads(),
    getAuditLogs(10),
  ]);

  const mondayCfg = getMondayConfig();
  const mondayReady =
    mondayCfg.isConfigured &&
    Boolean(mondayCfg.boards.quote.boardId) &&
    Boolean(mondayCfg.boards.financing.boardId) &&
    Boolean(mondayCfg.boards.contact.boardId);
  const storage = getStorageBackendInfo();

  const cards = [
    {
      label: 'Catalog Products',
      value: meta.categorizedProducts.toLocaleString(),
      sub: `${overrides.length} managed overrides`,
      href: '/admin/products',
      icon: Package,
    },
    {
      label: 'Authorized CAD Prices',
      value: pricing.length.toLocaleString(),
      sub: 'Isolated from public storefront',
      href: '/admin/pricing',
      icon: DollarSign,
    },
    {
      label: 'Used Equipment',
      value: usedItems.filter((i) => i.active).length.toLocaleString(),
      sub: `${usedItems.length} total listings`,
      href: '/admin/used-equipment',
      icon: Tag,
    },
    {
      label: 'Hero Banners',
      value: banners.filter((b) => b.active).length.toLocaleString(),
      sub: `${banners.length} total slides`,
      href: '/admin/banners',
      icon: ImageIcon,
    },
    {
      label: 'Customer Leads',
      value: leads.length.toLocaleString(),
      sub: `${leads.filter((l) => l.status === 'new').length} new inquiries`,
      href: '/admin/leads',
      icon: Inbox,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Dashboard Overview</h2>
        <p className="text-sm text-slate-600 mt-1">
          Manage products, authorized CAD pricing, used equipment, homepage banners, and customer leads.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#E76127] hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{c.label}</span>
                <Icon className="w-4 h-4 text-[#E76127]" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-2 tabular-nums">{c.value}</p>
              <p className="text-[11px] text-slate-500 mt-1">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* System Status + Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Integration &amp; Storage Status</h3>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5">
              {mondayReady ? (
                <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold text-slate-900">
                  Monday.com CRM: {mondayReady ? 'Connected' : 'Pending Credentials'}
                </p>
                <p className="text-slate-600 mt-0.5">
                  {mondayReady
                    ? 'All 3 boards (Quotes, Financing, Contact) are configured.'
                    : 'Set MONDAY_API_TOKEN and board IDs in environment variables to enable live CRM sync.'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#6FC030] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">
                  Persistence Backend: {storage.backend === 'upstash-redis' ? 'Upstash Redis' : 'Local JSON Store'}
                </p>
                <p className="text-slate-600 mt-0.5">
                  Image Storage: {storage.blobConfigured ? 'Vercel Blob' : 'Local public/uploads'}
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E76127] hover:underline"
          >
            Review Customer Leads <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">Recent Admin Activity</h3>
            <span className="text-[11px] text-slate-400">Latest 10 events</span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No admin mutations recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {auditLogs.map((log, i) => (
                <li key={`${log.timestamp}-${i}`} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900">{log.action}</span>{' '}
                    <span className="text-slate-600">on {log.resource}</span>{' '}
                    <span className="font-mono text-slate-500">({log.resourceId})</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                    <Clock className="w-3 h-3" />
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
