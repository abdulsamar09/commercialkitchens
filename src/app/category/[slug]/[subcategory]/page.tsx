import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, queryProducts } from '@/lib/catalog';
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
  const sub = cat?.subcategories.find((s) => s.slug === subcategory);
  if (!cat || !sub) notFound();

  const initialData = queryProducts({
    category: cat.slug,
    subcategory: sub.slug,
    pageSize: 24,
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
