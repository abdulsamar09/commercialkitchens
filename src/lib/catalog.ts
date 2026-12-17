import catalogData from '@/data/catalog.json';
import catalogMetaData from '@/data/catalog-meta.json';
import type {
  CatalogMeta,
  CategoryMeta,
  ManufacturerMeta,
  Product,
  ProductQueryParams,
  ProductQueryResult,
} from '@/types/catalog';

const PRODUCTS: Product[] = catalogData as Product[];
const META: CatalogMeta = catalogMetaData as CatalogMeta;

// Precomputed lookup maps for O(1) resolution
const PRODUCT_BY_SLUG = new Map<string, Product>();
const PRODUCT_BY_ID = new Map<string, Product>();
for (const p of PRODUCTS) {
  PRODUCT_BY_SLUG.set(p.slug, p);
  PRODUCT_BY_ID.set(p.id, p);
}

export function getCatalogMeta(): CatalogMeta {
  return META;
}

export function getCategories(): CategoryMeta[] {
  return META.categories;
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return META.categories.find((c) => c.slug === slug);
}

export function getManufacturers(): ManufacturerMeta[] {
  return META.manufacturers;
}

export function getManufacturerBySlug(slug: string): ManufacturerMeta | undefined {
  return META.manufacturers.find((m) => m.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCT_BY_SLUG.get(slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCT_BY_ID.get(id);
}

export function getFeaturedProducts(limit?: number): Product[] {
  const featured = META.featuredIds
    .map((id) => PRODUCT_BY_ID.get(id))
    .filter((p): p is Product => Boolean(p));

  if (!limit || featured.length >= limit) {
    return limit ? featured.slice(0, limit) : featured;
  }

  const seenIds = new Set(featured.map((p) => p.id));
  const seenMfgs = new Set(featured.map((p) => p.manufacturerSlug));
  const extras: Product[] = [];

  for (const p of PRODUCTS) {
    if (featured.length + extras.length >= limit) break;
    if (seenIds.has(p.id) || !p.imageUrl || p.category === 'Uncategorized') continue;
    if (!seenMfgs.has(p.manufacturerSlug)) {
      seenIds.add(p.id);
      seenMfgs.add(p.manufacturerSlug);
      extras.push(p);
    }
  }

  for (const p of PRODUCTS) {
    if (featured.length + extras.length >= limit) break;
    if (seenIds.has(p.id) || !p.imageUrl || p.category === 'Uncategorized') continue;
    seenIds.add(p.id);
    extras.push(p);
  }

  return [...featured, ...extras];
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameSub = PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      p.categorySlug === product.categorySlug &&
      p.subcategorySlug === product.subcategorySlug
  );
  if (sameSub.length >= limit) {
    return sameSub.slice(0, limit);
  }
  const sameCat = PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      p.categorySlug === product.categorySlug &&
      p.subcategorySlug !== product.subcategorySlug
  );
  return [...sameSub, ...sameCat].slice(0, limit);
}

function scoreRelevance(product: Product, terms: string[]): number {
  if (terms.length === 0) return 0;
  let score = 0;
  const itemLower = (product.itemNumber || '').toLowerCase();
  const modelLower = (product.model || '').toLowerCase();
  const mfgLower = product.manufacturer.toLowerCase();
  const titleLower = product.title.toLowerCase();
  const subLower = product.subcategory.toLowerCase();
  const catLower = product.category.toLowerCase();
  const descLower = product.description.toLowerCase();

  for (const term of terms) {
    if (itemLower === term || modelLower === term) score += 100;
    else if (itemLower.includes(term) || modelLower.includes(term)) score += 45;
    if (mfgLower === term) score += 40;
    else if (mfgLower.includes(term)) score += 20;
    if (titleLower.includes(term)) score += 25;
    if (subLower.includes(term)) score += 15;
    if (catLower.includes(term)) score += 10;
    if (descLower.includes(term)) score += 5;
  }
  if (product.imageUrl) score += 3;
  return score;
}

export function queryProducts(params: ProductQueryParams = {}): ProductQueryResult {
  const {
    q = '',
    category = '',
    subcategory = '',
    manufacturer = '',
    hasPower = false,
    hasBtu = false,
    hasSize = false,
    hasWeight = false,
    hasImage = false,
    sizeQuery = '',
    weightQuery = '',
    equipmentOnly = false,
    sort = 'relevance',
    page = 1,
    pageSize = 24,
    includeUncategorized = false,
  } = params;

  const trimmedQ = q.trim().toLowerCase();
  const terms = trimmedQ ? trimmedQ.split(/\s+/).filter(Boolean) : [];
  const mfgFilterList = manufacturer
    ? manufacturer
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : [];
  const catFilter = category.trim().toLowerCase();
  const subFilter = subcategory.trim().toLowerCase();
  const sizeQ = sizeQuery.trim().toLowerCase();
  const weightQ = weightQuery.trim().toLowerCase();

  // Base pool (respecting Uncategorized exclusion from main browsing unless explicitly requested)
  const baseFiltered: Product[] = [];
  for (const p of PRODUCTS) {
    if (!includeUncategorized && p.categorySlug === 'uncategorized') continue;
    if (catFilter && p.categorySlug !== catFilter && p.category.toLowerCase() !== catFilter) {
      continue;
    }
    if (subFilter && p.subcategorySlug !== subFilter && p.subcategory.toLowerCase() !== subFilter) {
      continue;
    }
    if (
      mfgFilterList.length > 0 &&
      !mfgFilterList.includes(p.manufacturerSlug) &&
      !mfgFilterList.includes(p.manufacturer.toLowerCase())
    ) {
      continue;
    }
    if (hasPower && !p.powerRequirements) continue;
    if (hasBtu && !p.btu) continue;
    if (hasSize && !p.size) continue;
    if (hasWeight && !p.weight) continue;
    if (hasImage && !p.imageUrl) continue;
    if (equipmentOnly && !p.isEquipment) continue;
    if (sizeQ && !(p.size || '').toLowerCase().includes(sizeQ)) continue;
    if (weightQ && !(p.weight || '').toLowerCase().includes(weightQ)) continue;

    if (terms.length > 0) {
      const hay = `${p.itemNumber || ''} ${p.model || ''} ${p.manufacturer} ${p.category} ${p.subcategory} ${p.title} ${p.description}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) continue;
    }
    baseFiltered.push(p);
  }

  // Build facets from matched set
  const mfgCounts = new Map<string, { name: string; slug: string; count: number }>();
  const catCounts = new Map<string, { name: string; slug: string; count: number }>();
  const subCounts = new Map<string, { name: string; slug: string; count: number }>();
  const attributes = {
    hasPower: 0,
    hasBtu: 0,
    hasSize: 0,
    hasWeight: 0,
    hasImage: 0,
  };

  for (const p of baseFiltered) {
    const m = mfgCounts.get(p.manufacturerSlug) || {
      name: p.manufacturer,
      slug: p.manufacturerSlug,
      count: 0,
    };
    m.count++;
    mfgCounts.set(p.manufacturerSlug, m);

    const c = catCounts.get(p.categorySlug) || {
      name: p.category,
      slug: p.categorySlug,
      count: 0,
    };
    c.count++;
    catCounts.set(p.categorySlug, c);

    const s = subCounts.get(p.subcategorySlug) || {
      name: p.subcategory,
      slug: p.subcategorySlug,
      count: 0,
    };
    s.count++;
    subCounts.set(p.subcategorySlug, s);

    if (p.powerRequirements) attributes.hasPower++;
    if (p.btu) attributes.hasBtu++;
    if (p.size) attributes.hasSize++;
    if (p.weight) attributes.hasWeight++;
    if (p.imageUrl) attributes.hasImage++;
  }

  // Sort
  const sorted = [...baseFiltered];
  if (sort === 'title-asc') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'title-desc') {
    sorted.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === 'manufacturer-asc') {
    sorted.sort((a, b) => a.manufacturer.localeCompare(b.manufacturer) || a.title.localeCompare(b.title));
  } else if (sort === 'item-asc') {
    sorted.sort((a, b) => (a.itemNumber || a.id).localeCompare(b.itemNumber || b.id));
  } else {
    // relevance: prioritize search score if query exists, otherwise images + specs + equipment
    if (terms.length > 0) {
      sorted.sort((a, b) => scoreRelevance(b, terms) - scoreRelevance(a, terms));
    } else {
      sorted.sort((a, b) => {
        const aScore = (a.imageUrl ? 4 : 0) + (a.model ? 2 : 0) + (a.powerRequirements || a.btu ? 2 : 0) + (a.size ? 1 : 0);
        const bScore = (b.imageUrl ? 4 : 0) + (b.model ? 2 : 0) + (b.powerRequirements || b.btu ? 2 : 0) + (b.size ? 1 : 0);
        return bScore - aScore;
      });
    }
  }

  const safePageSize = Math.min(Math.max(1, pageSize), 60);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: sorted.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    facets: {
      manufacturers: [...mfgCounts.values()].sort((a, b) => a.name.localeCompare(b.name)),
      categories: [...catCounts.values()].sort((a, b) => a.name.localeCompare(b.name)),
      subcategories: [...subCounts.values()].sort((a, b) => a.name.localeCompare(b.name)),
      attributes,
    },
  };
}
