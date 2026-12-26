'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  DollarSign,
  Tag,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'CAD Pricing', href: '/admin/pricing', icon: DollarSign },
  { label: 'Used Equipment', href: '/admin/used-equipment', icon: Tag },
  { label: 'Hero Banners', href: '/admin/banners', icon: ImageIcon },
  { label: 'Leads & CRM', href: '/admin/leads', icon: Inbox },
];

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const navList = (
    <nav className="space-y-1">
      {NAV_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
              active
                ? 'bg-[#E76127] text-white'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-[#F8F9FB] min-h-screen overflow-x-hidden">
      {/* Top Admin Header Strip */}
      <div className="bg-[#14181F] text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden min-w-[40px] min-h-[40px] p-2 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Open admin navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E76127] block">
                Client Admin Portal
              </span>
              <h1 className="text-sm sm:text-lg font-extrabold text-white truncate">
                Commercial Kitchens Store Management
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-slate-300">
              Signed in as <strong className="text-white">{adminEmail}</strong>
            </span>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-200 border border-white/20 rounded-md hover:border-[#E76127] hover:text-white transition-colors"
            >
              View Storefront <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 bg-white/10 hover:bg-red-600 text-white text-xs font-bold rounded-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Quick-Nav Strip */}
        <div className="lg:hidden border-t border-white/10 bg-[#1B2029]">
          <div className="max-w-[1440px] mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#E76127] text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body Layout */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col lg:flex-row gap-7 items-start">
        <aside className="hidden lg:block w-60 shrink-0 bg-[#14181F] text-white rounded-xl p-4 sticky top-28 shadow-sm">
          <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Dashboard Modules
          </p>
          {navList}
        </aside>

        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[#14181F] text-white h-full p-4 flex flex-col z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <span className="text-sm font-extrabold text-white">Admin Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                aria-label="Close admin menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navList}
          </div>
        </div>
      )}
    </div>
  );
}
