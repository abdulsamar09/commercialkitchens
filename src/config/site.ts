export interface FinancingProviderConfig {
  id: string;
  slotLabel: string;
  name: string;
  status: 'pending_client_details' | 'active';
  maxTermYears: number;
  notes: string;
}

export const SITE_CONFIG = {
  brandName: 'Commercial Kitchens Store',
  domain: 'commercialkitchens.store',
  tagline: 'Commercial Restaurant & Foodservice Equipment Supplier',
  logoPath: '/images/logo-commercial-kitchen.png',
  // Verified client contact details
  contact: {
    phoneDisplay: '+1 888 997 4679',
    phoneHref: 'tel:+18889974679',
    phoneNote: 'Toll-Free Sales & Equipment Support',
    email: 'info@commercialkitchens.store',
    emailNote: 'Quotes, Financing & General Inquiries',
    address: '617 Henderson Drive, Regina, Saskatchewan S4N 5X1',
    hours: 'Mon–Fri: 8:00 AM – 6:00 PM (Local Time — Editable)',
    isPlaceholder: false,
  },
  announcementBar: {
    promoText: 'Request Custom Commercial Equipment Quotes • Up to 5-Year Financing & CPS Extended Warranty Available on Qualifying Equipment',
  },
  // Checkout stays disabled until client supplies pricing & enables checkout
  commerce: {
    checkoutEnabled: false,
    quoteFirstMode: true,
    currency: 'CAD',
    locale: 'en-CA',
  },
  warranty: {
    provider: 'CPS',
    headline: 'Protect Your Equipment with Extended Warranty',
    subheadline: 'Up to 5-Year Extended Warranty on Qualifying Products.',
    badgeText: 'Up to 5-Year Extended Warranty on Qualifying Products — Powered by CPS',
    eligibilityNote:
      'Coverage terms, qualifying equipment categories, and pricing vary by unit and manufacturer. Contact our sales team to confirm CPS extended warranty eligibility for your quote.',
  },
  financing: {
    headline: 'Flexible Financing for Your Commercial Equipment',
    subheadline:
      'Request financing for qualifying equipment with available financing options of up to 5 years.',
    disclaimer:
      'Financing options of up to 5 years are available on qualifying equipment, subject to financing provider approval and terms.',
    // Client maintains 3 financing partners; populate names & links once supplied by client
    providers: [
      {
        id: 'provider-1',
        slotLabel: 'Financing Partner 1',
        name: 'Authorized Financing Partner — Details Pending Client Confirmation',
        status: 'pending_client_details',
        maxTermYears: 5,
        notes: 'Configure partner name, application link, and routing details in src/config/site.ts.',
      },
      {
        id: 'provider-2',
        slotLabel: 'Financing Partner 2',
        name: 'Authorized Financing Partner — Details Pending Client Confirmation',
        status: 'pending_client_details',
        maxTermYears: 5,
        notes: 'Configure partner name, application link, and routing details in src/config/site.ts.',
      },
      {
        id: 'provider-3',
        slotLabel: 'Financing Partner 3',
        name: 'Authorized Financing Partner — Details Pending Client Confirmation',
        status: 'pending_client_details',
        maxTermYears: 5,
        notes: 'Configure partner name, application link, and routing details in src/config/site.ts.',
      },
    ] as FinancingProviderConfig[],
  },
  socialLinks: [
    // Add client-verified social profile URLs here when supplied
  ] as { label: string; href: string }[],
  legal: {
    entityName: 'Commercial Kitchens Store (Legal Entity Name Pending Client Confirmation)',
    copyrightYear: 2026,
  },
};

export function formatCAD(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const PRIMARY_NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Shop All', href: '/shop' },
  { label: 'Cooking Equipment', href: '/category/cooking-equipment', categorySlug: 'cooking-equipment' },
  { label: 'Refrigeration & Freezing', href: '/category/refrigeration-and-freezing', categorySlug: 'refrigeration-and-freezing' },
  { label: 'Preparation Equipment', href: '/category/preparation-equipment', categorySlug: 'preparation-equipment' },
  { label: 'Bakery & Pizza Equipment', href: '/category/bakery-and-pizza-equipment', categorySlug: 'bakery-and-pizza-equipment' },
  { label: 'Coffee, Tea & Beverage', href: '/category/coffee-tea-and-beverage', categorySlug: 'coffee-tea-and-beverage' },
  { label: 'Dishwashing & Warewashing', href: '/category/dishwashing-and-warewashing', categorySlug: 'dishwashing-and-warewashing' },
  { label: 'Smallwares', href: '/category/smallwares', categorySlug: 'smallwares' },
  { label: 'Contact Us', href: '/contact' },
] as const;
