import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export interface ManagedHeroBanner {
  id: string;
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  href: string;
  active: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface UsedEquipmentItem {
  id: string;
  title: string;
  manufacturer: string;
  model: string;
  category: string;
  condition: 'Used - Good' | 'Used - Fair' | 'Refurbished' | 'Open-Box';
  priceCad: number | null;
  description: string;
  size?: string | null;
  powerRequirements?: string | null;
  imageUrl?: string | null;
  location: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductOverrideRecord {
  id: string;
  action: 'upsert' | 'delete';
  title?: string;
  manufacturer?: string;
  model?: string;
  category?: string;
  subcategory?: string;
  priceCad?: number | null;
  description?: string;
  size?: string | null;
  weight?: string | null;
  powerRequirements?: string | null;
  btu?: string | null;
  imageUrl?: string | null;
  updatedAt: string;
}

export interface ProductPricingRecord {
  productId: string;
  priceCad: number;
  currency: 'CAD';
  notes?: string;
  updatedAt: string;
  updatedByKeyId?: string;
}

export interface LeadRecord {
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
  updatedAt: string;
}

export const DEFAULT_HERO_BANNERS: ManagedHeroBanner[] = [
  {
    id: 'default-slide-1',
    desktopSrc: encodeURI('/images/banner 1.png'),
    mobileSrc: encodeURI('/images/banner mobile.png'),
    alt: 'Commercial Kitchens Store — Professional Ovens for Every Kitchen',
    href: '/category/cooking-equipment',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'default-slide-2',
    desktopSrc: encodeURI('/images/banner 2.png'),
    mobileSrc: encodeURI('/images/banner2 mobile.png'),
    alt: 'Commercial Kitchens Store — Premium Food Preparation Solutions: Pizza, Packaging & Curing',
    href: '/category/preparation-equipment',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'default-slide-3',
    desktopSrc: encodeURI('/images/banne 3.png'),
    mobileSrc: encodeURI('/images/mobile banner 3.png'),
    alt: 'Commercial Kitchens Store — Get the Equipment You Need. Pay Over Time. Up to 5-Year Financing.',
    href: '/financing',
    active: true,
    sortOrder: 3,
  },
];

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) return { url: url.replace(/\/+$/, ''), token };
  return null;
}

export function getStorageBackendInfo(): {
  backend: 'upstash-redis' | 'local-filesystem';
  postgresConfigured: boolean;
  blobConfigured: boolean;
} {
  return {
    backend: getUpstashConfig() ? 'upstash-redis' : 'local-filesystem',
    postgresConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
  };
}

async function resolveDataFile(fileName: string): Promise<string> {
  const localDir = path.join(process.cwd(), 'data');
  try {
    await fs.mkdir(localDir, { recursive: true });
    return path.join(localDir, fileName);
  } catch {
    const tmpDir = path.join(os.tmpdir(), 'ck-data');
    await fs.mkdir(tmpDir, { recursive: true });
    return path.join(tmpDir, fileName);
  }
}

async function readStoreKey<T>(key: string, fileName: string, fallback: T): Promise<T> {
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const res = await fetch(`${upstash.url}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${upstash.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const payload = (await res.json()) as { result: string | null };
        if (payload.result) {
          return JSON.parse(payload.result) as T;
        }
        return fallback;
      }
    } catch {
      // Fall through to local file fallback
    }
  }

  try {
    const filePath = await resolveDataFile(fileName);
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeStoreKey<T>(key: string, fileName: string, data: T): Promise<void> {
  const upstash = getUpstashConfig();
  if (upstash) {
    const res = await fetch(`${upstash.url}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(data)),
    });
    if (!res.ok) {
      throw new Error(`Persistent Upstash Redis write failed with status ${res.status}`);
    }
    return;
  }

  const filePath = await resolveDataFile(fileName);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export async function getHeroBanners(): Promise<ManagedHeroBanner[]> {
  const stored = await readStoreKey<ManagedHeroBanner[] | null>(
    'cks:hero-banners',
    'hero-banners.json',
    null
  );
  if (!stored || stored.length === 0) {
    return DEFAULT_HERO_BANNERS;
  }
  return stored.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveHeroBanners(banners: ManagedHeroBanner[]): Promise<void> {
  await writeStoreKey('cks:hero-banners', 'hero-banners.json', banners);
}

export async function getUsedEquipment(): Promise<UsedEquipmentItem[]> {
  return readStoreKey<UsedEquipmentItem[]>('cks:used-equipment', 'used-equipment.json', []);
}

export async function saveUsedEquipment(items: UsedEquipmentItem[]): Promise<void> {
  await writeStoreKey('cks:used-equipment', 'used-equipment.json', items);
}

export async function getProductOverrides(): Promise<ProductOverrideRecord[]> {
  return readStoreKey<ProductOverrideRecord[]>(
    'cks:product-overrides',
    'product-overrides.json',
    []
  );
}

export async function saveProductOverrides(records: ProductOverrideRecord[]): Promise<void> {
  await writeStoreKey('cks:product-overrides', 'product-overrides.json', records);
}

export async function getProductPricing(): Promise<ProductPricingRecord[]> {
  return readStoreKey<ProductPricingRecord[]>('cks:product-pricing', 'product-pricing.json', []);
}

export async function saveProductPricing(records: ProductPricingRecord[]): Promise<void> {
  await writeStoreKey('cks:product-pricing', 'product-pricing.json', records);
}

export async function getLeads(): Promise<LeadRecord[]> {
  const leads = await readStoreKey<LeadRecord[]>('cks:leads', 'leads.json', []);
  return leads.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function saveLeads(records: LeadRecord[]): Promise<void> {
  await writeStoreKey('cks:leads', 'leads.json', records);
}
