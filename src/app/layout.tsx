import type { Metadata } from 'next';
import './globals.css';
import { getCategories, getManufacturers } from '@/lib/catalog';
import { QuoteCartProvider } from '@/context/QuoteCartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteDrawer } from '@/components/QuoteDrawer';

export const metadata: Metadata = {
  title: {
    default: 'Commercial Kitchens Store | Commercial Restaurant & Foodservice Equipment',
    template: '%s | Commercial Kitchens Store',
  },
  description:
    'Commercial Kitchens Store — browse 5,800+ commercial restaurant and foodservice equipment items across 22 authorized manufacturers. Request custom quotes in CAD, up to 5-year financing, and CPS extended warranty options.',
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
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
