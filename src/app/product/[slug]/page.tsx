import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, FileText, Info } from 'lucide-react';
import { getProductBySlug, getRelatedProducts, isVisibleSubcategory } from '@/lib/catalog';
import { getProductPricing } from '@/lib/managed-store';
import { formatCAD, SITE_CONFIG } from '@/config/site';
import { ProductImage } from '@/components/ProductImage';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailActions } from '@/components/ProductDetailActions';
import { QuoteRequestForm } from '@/components/forms/QuoteRequestForm';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: `${product.title} | ${product.manufacturer}`,
    description: `${product.manufacturer} ${product.title}${
      product.model ? ` (Model ${product.model})` : ''
    }. ${product.shortDescription}`,
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);
  const showAdminPrices = process.env.CKS_SHOW_ADMIN_PRICES === 'true';
  const adminPriceRecord = showAdminPrices
    ? (await getProductPricing()).find((p) => p.productId === product.id) || null
    : null;

  const specRows: { label: string; value: string }[] = [
    { label: 'Manufacturer', value: product.manufacturer },
    ...(product.model ? [{ label: 'Model Number', value: product.model }] : []),
    ...(product.itemNumber ? [{ label: 'Item Number', value: product.itemNumber }] : []),
    { label: 'Category', value: product.category },
    { label: 'Subcategory', value: product.subcategory },
    ...(product.size ? [{ label: 'Size / Dimensions', value: product.size }] : []),
    ...(product.weight ? [{ label: 'Weight', value: product.weight }] : []),
    ...(product.powerRequirements
      ? [{ label: 'Electrical Power Requirements', value: product.powerRequirements }]
      : []),
    ...(product.btu ? [{ label: 'Gas BTU', value: product.btu }] : []),
  ];

  // Product JSON-LD containing ONLY verified catalog fields (no fake price/offers)
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || product.shortDescription,
    brand: {
      '@type': 'Brand',
      name: product.manufacturer,
    },
    category: `${product.category} > ${product.subcategory}`,
    ...(product.itemNumber ? { sku: product.itemNumber } : {}),
    ...(product.model ? { mpn: product.model } : {}),
    ...(product.imageUrl ? { image: [product.imageUrl] } : {}),
  };

  return (
    <div className="bg-[#F8F9FB] min-h-screen pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#E76127]">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#E76127]">Shop All</Link>
          {product.categorySlug !== 'uncategorized' && (
            <>
              <span>/</span>
              <Link href={`/category/${product.categorySlug}`} className="hover:text-[#E76127]">
                {product.category}
              </Link>
              {isVisibleSubcategory(product.categorySlug, product.subcategorySlug) && (
                <>
                  <span>/</span>
                  <Link
                    href={`/category/${product.categorySlug}/${product.subcategorySlug}`}
                    className="hover:text-[#E76127]"
                  >
                    {product.subcategory}
                  </Link>
                </>
              )}
            </>
          )}
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-xs">{product.title}</span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-0 sm:px-6 lg:px-8 pt-0 sm:pt-8 space-y-4 sm:space-y-10">
        {/* Top Product Overview Grid */}
        <div className="bg-white border-b border-slate-200 sm:border sm:rounded-xl px-4 py-5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left: Product Image */}
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-square max-h-[460px] w-full bg-white border border-slate-200 rounded-lg p-3 sm:p-6 flex items-center justify-center overflow-hidden">
              <ProductImage
                src={product.imageUrl}
                alt={`${product.manufacturer} ${product.title}`}
                manufacturer={product.manufacturer}
                model={product.model}
                category={product.category}
                priority
              />
            </div>
            {product.imageUrl && (
              <div className="flex items-center gap-2">
                <div className="w-16 h-16 border-2 border-[#E76127] rounded-md p-1.5 bg-white flex items-center justify-center">
                  <ProductImage
                    src={product.imageUrl}
                    alt={`${product.title} thumbnail`}
                    manufacturer={product.manufacturer}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right: Main Product Info & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <Link
                href={`/brands/${product.manufacturerSlug}`}
                className="inline-flex items-center px-3 py-1 rounded text-xs font-extrabold uppercase tracking-wider bg-[#14181F] text-white hover:bg-[#E76127] transition-colors"
              >
                {product.manufacturer}
              </Link>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3 leading-tight">
                {product.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-mono">
                {product.model && (
                  <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-slate-800 tabular-nums">
                    Model #: <strong>{product.model}</strong>
                  </span>
                )}
                {product.itemNumber && (
                  <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-slate-800 tabular-nums">
                    Item #: <strong>{product.itemNumber}</strong>
                  </span>
                )}
                <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-sans">
                  {product.subcategory}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 text-sm text-slate-700 leading-relaxed">
              {product.description}
            </div>

            {/* Optional Local-Test Admin CAD Price (only active when CKS_SHOW_ADMIN_PRICES=true) */}
            {adminPriceRecord && (
              <div className="p-4 rounded-lg bg-[#F0FAE8] border border-[#CBEB8E] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6C09] block">
                    Authorized CAD Price
                  </span>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                    {formatCAD(adminPriceRecord.priceCad)} <span className="text-sm font-bold text-slate-600">CAD</span>
                  </p>
                </div>
                {adminPriceRecord.notes && (
                  <span className="text-xs text-slate-600">{adminPriceRecord.notes}</span>
                )}
              </div>
            )}

            {/* Quote-First Pricing Notice */}
            <div className="p-3.5 rounded-lg bg-[#FFF3ED] border border-[#F5C5AE] flex items-start gap-2.5 text-xs text-slate-800">
              <Info className="w-4 h-4 text-[#E76127] shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Commercial Pricing by Quote:</strong>{' '}
                Pricing is confirmed directly by our sales team based on configuration, quantity, and freight requirements. Add this unit to your Quote List or submit the quote form below.
              </div>
            </div>

            <ProductDetailActions product={product} />

            {/* Extended Warranty Availability */}
            {product.isEquipment && product.id !== '58002002' ? (
              <div className="p-4 rounded-lg bg-[#F0FAE8] border border-[#CBEB8E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#2F6C09] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-extrabold text-[#2F6C09]">
                      {SITE_CONFIG.warranty.badgeText}
                    </p>
                    <p className="text-[11px] text-slate-700 mt-0.5">
                      Ask our team to confirm CPS extended warranty eligibility and terms for this unit.
                    </p>
                  </div>
                </div>
                <Link
                  href="/warranty"
                  className="text-xs font-bold text-[#2F6C09] hover:underline shrink-0"
                >
                  Warranty Info →
                </Link>
              </div>
            ) : product.id === '58002002' ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Financing &amp; Extended Warranty Eligibility
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Financing and CPS extended warranty eligibility for this model are subject to confirmation by our sales team.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Product Specifications & Information */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
          <div className="lg:col-span-7 bg-white border-y border-slate-200 sm:border sm:rounded-xl px-4 py-5 sm:p-6 lg:p-8">
            <h2 className="text-xl font-extrabold text-slate-900 mb-4">
              Product Specifications
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Showing verified technical specifications published in our Master Equipment Catalog.
            </p>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-200">
                  {specRows.map((row) => (
                    <tr key={row.label} className="odd:bg-slate-50/70">
                      <th className="text-left font-semibold text-slate-700 px-4 py-3 w-2/5 align-top">
                        {row.label}
                      </th>
                      <td className="px-4 py-3 text-slate-900 break-words">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inline Request a Quote Form */}
          <div
            id="product-quote-form"
            className="lg:col-span-5 bg-white border-y border-slate-200 sm:border sm:rounded-xl px-4 py-5 sm:p-6 lg:p-8"
          >
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-[#E76127]" />
              <h2 className="text-xl font-extrabold text-slate-900">Request a Quote</h2>
            </div>
            <p className="text-xs text-slate-600 mb-5">
              Request pricing and availability for{' '}
              <strong className="text-slate-900">{product.manufacturer} {product.title}</strong>.
            </p>
            <QuoteRequestForm
              compact
              prefillEquipment={`${product.manufacturer} — ${product.title}`}
              prefillModelOrItem={product.model || product.itemNumber || product.id}
              sourcePage={`/product/${product.slug}`}
            />
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="px-4 sm:px-0 pt-4">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Related Commercial Equipment
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  More authorized equipment in {product.category}
                </p>
              </div>
              {product.categorySlug !== 'uncategorized' && (
                <Link
                  href={`/category/${product.categorySlug}`}
                  className="text-xs font-bold text-[#E76127] hover:underline"
                >
                  View All {product.category} →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
