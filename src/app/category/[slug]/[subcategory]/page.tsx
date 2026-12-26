import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getCategoryBySlug, getRawCategoryBySlug, queryProducts } from '@/lib/catalog';
import { getUsedEquipment } from '@/lib/managed-store';
import { mapUsedEquipmentToProducts } from '@/lib/catalog';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

interface SubcategoryPageProps {
  params: Promise<{ slug: string; subcategory: string }>;
}

export async function generateMetadata({ params }: SubcategoryPageProps): Promise<Metadata> {
  const { slug, subcategory } = await params;
  const cat = getCategoryBySlug(slug);
  const sub = cat?.subcategories.find((s) => s.slug === subcategory);
  if (!cat || !sub) return { title: 'Subcategory Not Found' };
  return {
    title: `${sub.name} | ${cat.name}`,
    description: `Explore ${sub.count} commercial ${sub.name} items in ${cat.name}. Request custom B2B quotes from authorized manufacturers.`,
  };
}

export default async function SubcategoryPage({ params }: SubcategoryPageProps) {
  const { slug, subcategory } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const sub = cat.subcategories.find((s) => s.slug === subcategory);
  if (!sub) {
    // If this subcategory had < 5 products and was merged into its parent category, redirect cleanly
    const rawCat = getRawCategoryBySlug(slug);
    if (rawCat?.subcategories.some((s) => s.slug === subcategory)) {
      redirect(`/category/${cat.slug}`);
    }
    notFound();
  }

  const usedItems = mapUsedEquipmentToProducts(await getUsedEquipment());
  const initialData = queryProducts({
    category: cat.slug,
    subcategory: sub.slug,
    pageSize: 24,
    usedItems,
  });

  return (
    <ShopCatalogClient
      initialData={initialData}
      lockedCategory={cat.slug}
      lockedSubcategory={sub.slug}
      title={sub.name}
      subtitle={`${sub.count.toLocaleString()} products in ${cat.name} → ${sub.name}.`}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Shop All', href: '/shop' },
        { label: cat.name, href: `/category/${cat.slug}` },
        { label: sub.name },
      ]}
    />
  );
}
