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
    phoneDisplay: '1-888-997-4679',
    phoneHref: 'tel:+18889974679',
    phoneNote: 'Toll-Free Sales & Equipment Support',
    secondaryPhoneDisplay: '306-209-6203',
    secondaryPhoneHref: 'tel:+13062096203',
    email: 'info@commercialkitchens.store',
    emailNote: 'Quotes, Financing & General Inquiries',
    address: '617 Henderson Drive, Regina, SK S4N 5X1',
    hqLabel: '617 Henderson Drive, Regina, SK — Headquarters',
    hours: 'Mon–Fri 7am–5pm, Sat 9am–4pm',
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
  },
  socialLinks: [
    // Add client-verified social profile URLs here when supplied
  ] as { label: string; href: string }[],
  legal: {
    entityName: 'Commercial Kitchens Store',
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
  { label: 'Shop Equipment', href: '/shop', hasMega: true },
  { label: 'Brands', href: '/brands' },
  { label: 'Restaurants', href: '/restaurants' },
  { label: 'Financing & Warranty', href: '/financing', hasDropdown: true },
  { label: 'Used Equipment', href: '/used-equipment' },
  { label: 'Locations', href: '/locations' },
] as const;

export interface MegaMenuGroup {
  title: string;
  items: { label: string; slug: string }[];
}

export const SHOP_EQUIPMENT_GROUPS: MegaMenuGroup[] = [
  {
    title: 'Cook & Bake',
    items: [
      { label: 'Cooking Equipment', slug: 'cooking-equipment' },
      { label: 'Bakery & Pizza', slug: 'bakery-and-pizza-equipment' },
      { label: 'Food Warmers & Holding', slug: 'food-warmers-and-accessories' },
      { label: 'Ventilation', slug: 'ventilation' },
    ],
  },
  {
    title: 'Refrigeration',
    items: [
      { label: 'Refrigeration', slug: 'refrigeration-and-freezing' },
      { label: 'Ice Machines', slug: 'ice-machines' },
    ],
  },
  {
    title: 'Preparation & Work Areas',
    items: [
      { label: 'Food Preparation', slug: 'preparation-equipment' },
      { label: 'Smallwares', slug: 'smallwares' },
      { label: 'Work Tables', slug: 'stainless-steel-work-tables' },
      { label: 'Commercial Sinks', slug: 'commercial-sinks-and-accessories' },
    ],
  },
  {
    title: 'Beverage, Dishwashing & Cleaning',
    items: [
      { label: 'Coffee, Tea & Beverage', slug: 'coffee-tea-and-beverage' },
      { label: 'Dishwashing & Warewashing', slug: 'dishwashing-and-warewashing' },
      { label: 'Cleaning Products', slug: 'cleaning-products' },
    ],
  },
  {
    title: 'Storage, Furniture & Supplies',
    items: [
      { label: 'Storage & Transport', slug: 'storage-shelving-and-cabinets' },
      { label: 'Furniture', slug: 'furniture' },
      { label: 'Packaging', slug: 'packaging-equipment' },
      { label: 'Food Products', slug: 'food-products-and-ingredients' },
    ],
  },
];

export const FINANCING_WARRANTY_LINKS = [
  { label: 'Financing Request', href: '/financing' },
  { label: 'CPS Extended Warranty', href: '/warranty' },
  { label: 'Dishwasher Rental Program', href: '/dishwasher-rental' },
] as const;

export const HOMEPAGE_FEATURED_CATEGORY_ITEMS = [
  { label: 'Smallwares', slug: 'smallwares' },
  { label: 'Preparation', slug: 'preparation-equipment' },
  { label: 'Bakery & Pizza', slug: 'bakery-and-pizza-equipment' },
  { label: 'Cooking', slug: 'cooking-equipment' },
  { label: 'Work Tables', slug: 'stainless-steel-work-tables' },
  { label: 'Refrigeration', slug: 'refrigeration-and-freezing' },
  { label: 'Storage', slug: 'storage-shelving-and-cabinets' },
  { label: 'Coffee, Tea & Beverage', slug: 'coffee-tea-and-beverage' },
] as const;
