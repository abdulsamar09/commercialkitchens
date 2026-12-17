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
  imageUrl?: string | null;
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

async function readJsonFile<T>(fileName: string, fallback: T): Promise<T> {
  try {
    const filePath = await resolveDataFile(fileName);
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(fileName: string, data: T): Promise<void> {
  const filePath = await resolveDataFile(fileName);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export async function getHeroBanners(): Promise<ManagedHeroBanner[]> {
  const stored = await readJsonFile<ManagedHeroBanner[] | null>('hero-banners.json', null);
  if (!stored || stored.length === 0) {
    return DEFAULT_HERO_BANNERS;
  }
  return stored.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveHeroBanners(banners: ManagedHeroBanner[]): Promise<void> {
  await writeJsonFile('hero-banners.json', banners);
}

export async function getUsedEquipment(): Promise<UsedEquipmentItem[]> {
  return readJsonFile<UsedEquipmentItem[]>('used-equipment.json', []);
}

export async function saveUsedEquipment(items: UsedEquipmentItem[]): Promise<void> {
  await writeJsonFile('used-equipment.json', items);
}

export async function getProductOverrides(): Promise<ProductOverrideRecord[]> {
  return readJsonFile<ProductOverrideRecord[]>('product-overrides.json', []);
}

export async function saveProductOverrides(records: ProductOverrideRecord[]): Promise<void> {
  await writeJsonFile('product-overrides.json', records);
}
