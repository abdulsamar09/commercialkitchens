import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, mapUsedEquipmentToProducts, queryProducts } from '@/lib/catalog';
import { getUsedEquipment } from '@/lib/managed-store';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: 'Category Not Found' };
  return {
    title: category.name,
    description: `Browse ${category.count} commercial ${category.name} products across ${category.subcategories.length} subcategories from client-authorized manufacturers.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const usedItems = mapUsedEquipmentToProducts(await getUsedEquipment());
  const initialData = queryProducts({ category: category.slug, pageSize: 24, usedItems });

  return (
    <ShopCatalogClient
      initialData={initialData}
      lockedCategory={category.slug}
      title={category.name}
      subtitle={`${category.count.toLocaleString()} commercial equipment products across ${category.subcategories.length} subcategories.`}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Shop All', href: '/shop' },
        { label: category.name },
      ]}
      subcategoriesBar={category.subcategories.map((sub) => ({
        name: sub.name,
        slug: sub.slug,
        count: sub.count,
        href: `/category/${category.slug}/${sub.slug}`,
      }))}
    />
  );
}
