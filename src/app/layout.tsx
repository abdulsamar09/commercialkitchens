import type { Metadata } from 'next';
import './globals.css';
import { getCategories, getManufacturers } from '@/lib/catalog';
import { QuoteCartProvider } from '@/context/QuoteCartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteDrawer } from '@/components/QuoteDrawer';

export const metadata: Metadata = {
  title: {
    default: 'Commercial Kitchens | Commercial Restaurant & Foodservice Equipment',
    template: '%s | Commercial Kitchens',
  },
  description:
    'Browse 5,800+ commercial restaurant and foodservice equipment items across 22 authorized manufacturers. Request custom quotes, up to 5-year financing, and CPS extended warranty options.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = getCategories();
  const manufacturers = getManufacturers();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8F9FB] text-slate-900">
        <QuoteCartProvider>
          <Header categories={categories} manufacturers={manufacturers} />
          <main className="flex-1">{children}</main>
          <Footer categories={categories} manufacturers={manufacturers} />
          <QuoteDrawer />
        </QuoteCartProvider>
      </body>
    </html>
  );
}
