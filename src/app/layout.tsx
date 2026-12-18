import type { Metadata } from 'next';
import './globals.css';
import { getCategories, getManufacturers } from '@/lib/catalog';
import { QuoteCartProvider } from '@/context/QuoteCartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteDrawer } from '@/components/QuoteDrawer';

const SITE_BASE_URL =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'https://commercialkitchens.store');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_BASE_URL),
  title: {
    default: 'Commercial Kitchens Store | Commercial Restaurant & Foodservice Equipment',
    template: '%s | Commercial Kitchens Store',
  },
  description:
    'Shop commercial restaurant equipment, cooking, refrigeration, bakery, beverage & warewashing equipment across 22 authorized manufacturers. Request custom CAD quotes & up to 5-year financing.',
  icons: {
    icon: '/images/logo-commercial-kitchen.png',
    shortcut: '/images/logo-commercial-kitchen.png',
    apple: '/images/logo-commercial-kitchen.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'Commercial Kitchens Store',
    title: 'Commercial Kitchens Store | Commercial Restaurant & Foodservice Equipment',
    description:
      'Shop commercial restaurant equipment, cooking, refrigeration, bakery, beverage & warewashing equipment across 22 authorized manufacturers.',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Commercial Kitchens Store | Commercial Restaurant & Foodservice Equipment',
    description:
      'Shop commercial restaurant equipment, cooking, refrigeration, bakery, beverage & warewashing equipment across 22 authorized manufacturers.',
  },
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
