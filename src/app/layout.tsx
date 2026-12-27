import type { Metadata } from 'next';
import './globals.css';
import { getCategories, getManufacturers } from '@/lib/catalog';
import { QuoteCartProvider } from '@/context/QuoteCartContext';
import { SiteChrome } from '@/components/SiteChrome';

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
  // Strip nested subcategory arrays from global layout payload to keep every page's RSC payload lightweight
  const categories = getCategories().map((c) => ({
    name: c.name,
    slug: c.slug,
    count: c.count,
    imageUrl: null,
    subcategories: [],
  }));
  const manufacturers = getManufacturers().map((m) => ({
    name: m.name,
    slug: m.slug,
    count: m.count,
    categories: [],
    sampleImageUrl: null,
  }));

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
          <SiteChrome categories={categories} manufacturers={manufacturers}>
            {children}
          </SiteChrome>
        </QuoteCartProvider>
      </body>
    </html>
  );
}
