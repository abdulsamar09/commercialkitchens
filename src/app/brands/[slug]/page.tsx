import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getManufacturerBySlug, mapUsedEquipmentToProducts, queryProducts } from '@/lib/catalog';
import { getUsedEquipment } from '@/lib/managed-store';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

interface BrandDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BrandDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const mfg = getManufacturerBySlug(slug);
  if (!mfg) return { title: 'Brand Not Found' };
  return {
    title: `${mfg.name} Commercial Equipment`,
    description: `Browse ${mfg.count} authorized ${mfg.name} commercial products. View specs, dimensions, electrical/BTU details, and request a custom quote.`,
  };
}

export default async function BrandDetailPage({ params }: BrandDetailPageProps) {
  const { slug } = await params;
  const mfg = getManufacturerBySlug(slug);
  if (!mfg) notFound();

  const usedItems = mapUsedEquipmentToProducts(await getUsedEquipment());
  const initialData = queryProducts({ manufacturer: mfg.slug, pageSize: 24, usedItems });

  return (
    <ShopCatalogClient
      initialData={initialData}
      lockedManufacturer={mfg.slug}
      title={`${mfg.name} Commercial Equipment`}
      subtitle={`${mfg.count.toLocaleString()} authorized ${mfg.name} products${
        mfg.categories.length > 0 ? ` across ${mfg.categories.join(', ')}` : ''
      }.`}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Brands', href: '/brands' },
        { label: mfg.name },
      ]}
    />
  );
}
