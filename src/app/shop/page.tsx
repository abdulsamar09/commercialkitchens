import type { Metadata } from 'next';
import { mapUsedEquipmentToProducts, queryProducts } from '@/lib/catalog';
import { getUsedEquipment } from '@/lib/managed-store';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const metadata: Metadata = {
  title: 'Shop All Commercial Kitchen Equipment',
  description:
    'Browse 5,800+ commercial restaurant equipment items across 17 categories and 22 authorized manufacturers. Filter by category, brand, power, BTU, and dimensions.',
};

interface ShopPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const subcategory = typeof sp.subcategory === 'string' ? sp.subcategory : '';
  const manufacturer = typeof sp.manufacturer === 'string' ? sp.manufacturer : '';
  const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;

  const usedItems = mapUsedEquipmentToProducts(await getUsedEquipment());

  const initialData = queryProducts({
    q,
    category,
    subcategory,
    manufacturer,
    page,
    pageSize: 24,
    usedItems,
  });

  return (
    <ShopCatalogClient
      initialData={initialData}
      initialQuery={q}
      initialCategory={category}
      initialSubcategory={subcategory}
      initialManufacturer={manufacturer}
      title={q ? `Search Results for "${q}"` : 'Shop All Commercial Equipment'}
      subtitle="Browse authorized commercial foodservice equipment across 17 departments and 22 manufacturers. Request quotes with zero obligation."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Shop All Equipment' }]}
    />
  );
}
