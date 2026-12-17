import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCategoryBySlug, queryProducts } from '@/lib/catalog';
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

  const initialData = queryProducts({ category: category.slug, pageSize: 24 });

  return (
    <div>
      {/* Quick Subcategory Strip */}
      {category.subcategories.length > 0 && (
        <div className="bg-[#14181F] text-white border-b border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Subcategories:
            </span>
            {category.subcategories.slice(0, 14).map((sub) => (
              <Link
                key={sub.slug}
                href={`/category/${category.slug}/${sub.slug}`}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#E76127] text-xs text-slate-100 whitespace-nowrap transition-colors shrink-0"
              >
                {sub.name} ({sub.count})
              </Link>
            ))}
          </div>
        </div>
      )}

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
      />
    </div>
  );
}
