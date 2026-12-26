'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteDrawer } from '@/components/QuoteDrawer';
import { SITE_CONFIG } from '@/config/site';
import type { CategoryMeta, ManufacturerMeta } from '@/types/catalog';

interface SiteChromeProps {
  categories: CategoryMeta[];
  manufacturers: ManufacturerMeta[];
  children: React.ReactNode;
}

export function SiteChrome({ categories, manufacturers, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return (
      <>
        <main className="flex-1">{children}</main>
        <footer className="bg-[#14181F] text-slate-400 border-t border-slate-800 py-4 text-center text-xs">
          &copy; {SITE_CONFIG.legal.copyrightYear} {SITE_CONFIG.brandName} &mdash; Client Admin Portal
        </footer>
      </>
    );
  }

  return (
    <>
      <Header categories={categories} manufacturers={manufacturers} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} manufacturers={manufacturers} />
      <QuoteDrawer />
    </>
  );
}
