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

export const MIN_SUBCATEGORY_PRODUCTS = 5;

const STANDARD_VOLTAGES = [
  '110V',
  '115V',
  '120V',
  '208V',
  '220V',
  '230V',
  '240V',
  '400V',
  '480V',
] as const;

const STANDARD_VOLTAGE_SET = new Set<string>(STANDARD_VOLTAGES);

// Runtime-merged categories: subcategories with < 5 products are merged into their parent category
// without modifying the approved catalog.json or catalog-meta.json files.
const MERGED_CATEGORIES: CategoryMeta[] = META.categories.map((cat) => ({
  ...cat,
  subcategories: cat.subcategories.filter((sub) => sub.count >= MIN_SUBCATEGORY_PRODUCTS),
}));

const VISIBLE_SUBCATEGORY_KEYS = new Set<string>();
for (const cat of MERGED_CATEGORIES) {
  for (const sub of cat.subcategories) {
    VISIBLE_SUBCATEGORY_KEYS.add(`${cat.slug}::${sub.slug}`);
  }
}

// Precomputed lookup maps for O(1) resolution
const PRODUCT_BY_SLUG = new Map<string, Product>();
const PRODUCT_BY_ID = new Map<string, Product>();
for (const p of PRODUCTS) {
  PRODUCT_BY_SLUG.set(p.slug, p);
  PRODUCT_BY_ID.set(p.id, p);
}

const CATEGORY_BY_NAME_LOWER = new Map<string, CategoryMeta>();
for (const c of MERGED_CATEGORIES) {
  CATEGORY_BY_NAME_LOWER.set(c.name.toLowerCase(), c);
  CATEGORY_BY_NAME_LOWER.set(c.slug, c);
}

const MANUFACTURER_BY_NAME_LOWER = new Map<string, ManufacturerMeta>();
for (const m of META.manufacturers) {
  MANUFACTURER_BY_NAME_LOWER.set(m.name.toLowerCase(), m);
  MANUFACTURER_BY_NAME_LOWER.set(m.slug, m);
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extractVoltages(powerRequirements: string | null): string[] {
  if (!powerRequirements) return [];
  const found = new Set<string>();
  // Match standalone voltages like 120V, 208 V, and dual voltages like 120/208V or 208-240V
  const pattern = /\b(110|115|120|208|220|230|240|400|480)(?:\s*[/\-–]\s*(110|115|120|208|220|230|240|400|480))?\s*(?:V|VAC|VOLTS?)?\b/gi;
  for (const match of powerRequirements.matchAll(pattern)) {
    const rawSnippet = match[0];
    const hasVoltageHint = /v|volt/i.test(rawSnippet) || /volt|v\b|ph|hz|amp/i.test(powerRequirements);
    if (!hasVoltageHint) continue;
    const v1 = `${match[1]}V`;
    if (STANDARD_VOLTAGE_SET.has(v1)) found.add(v1);
    if (match[2]) {
      const v2 = `${match[2]}V`;
      if (STANDARD_VOLTAGE_SET.has(v2)) found.add(v2);
    }
  }
  return STANDARD_VOLTAGES.filter((v) => found.has(v));
}

export function getProductFuelTypes(product: Pick<Product, 'powerRequirements' | 'btu'>): {
  electric: boolean;
  gas: boolean;
  manual: boolean;
} {
  const power = product.powerRequirements || '';
  const hasBtu = Boolean(product.btu);
  const gasInPower = /\b(natural gas|liquid propane|lp gas|propane|ng\/lp|btu)\b/i.test(power);
  const gas = hasBtu || gasInPower;
  const hasElectricHint =
    Boolean(power) &&
    (!gasInPower || /\b(\d+\s*v|vac|volt|watt|kw|amp|hz|ph|electric|battery|plug|nema)\b/i.test(power));
  const electric = hasElectricHint;
  const manual = !electric && !gas;
  return { electric, gas, manual };
}

// Precompute fuel & voltage metadata per catalog product for fast filtering
const PRODUCT_VOLTAGES = new Map<string, string[]>();
const PRODUCT_FUEL = new Map<string, { electric: boolean; gas: boolean; manual: boolean }>();
const CATALOG_VOLTAGE_SET = new Set<string>();

for (const p of PRODUCTS) {
  const volts = extractVoltages(p.powerRequirements);
  PRODUCT_VOLTAGES.set(p.id, volts);
  PRODUCT_FUEL.set(p.id, getProductFuelTypes(p));
  if (p.categorySlug !== 'uncategorized') {
    for (const v of volts) CATALOG_VOLTAGE_SET.add(v);
  }
}

const ORDERED_CATALOG_VOLTAGES = STANDARD_VOLTAGES.filter((v) => CATALOG_VOLTAGE_SET.has(v));

export function getCatalogMeta(): CatalogMeta {
  return {
    ...META,
    categories: MERGED_CATEGORIES,
  };
}

export function getCategories(): CategoryMeta[] {
  return MERGED_CATEGORIES;
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return MERGED_CATEGORIES.find((c) => c.slug === slug);
}

export function getRawCategoryBySlug(slug: string): CategoryMeta | undefined {
  return META.categories.find((c) => c.slug === slug);
}

export function isVisibleSubcategory(categorySlug: string, subcategorySlug: string): boolean {
  return VISIBLE_SUBCATEGORY_KEYS.has(`${categorySlug}::${subcategorySlug}`);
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

export interface UsedEquipmentSourceItem {
  id: string;
  title: string;
  manufacturer: string;
  model: string;
  category: string;
  condition: string;
  priceCad?: number | null;
  description: string;
  size?: string | null;
  powerRequirements?: string | null;
  imageUrl?: string | null;
  location: string;
  active: boolean;
}

export function mapUsedEquipmentToProducts(items: UsedEquipmentSourceItem[]): Product[] {
  return items
    .filter((item) => item.active)
    .map((item) => {
      const matchedCat =
        CATEGORY_BY_NAME_LOWER.get(item.category.trim().toLowerCase()) ||
        CATEGORY_BY_NAME_LOWER.get(slugify(item.category));
      const matchedMfg =
        MANUFACTURER_BY_NAME_LOWER.get(item.manufacturer.trim().toLowerCase()) ||
        MANUFACTURER_BY_NAME_LOWER.get(slugify(item.manufacturer));

      const shortDescription =
        item.description.length > 155
          ? `${item.description.slice(0, 152).replace(/\s+\S*$/, '')}…`
          : item.description;

      return {
        id: `used:${item.id}`,
        slug: `used-${slugify(item.id)}`,
        itemNumber: null,
        manufacturer: matchedMfg ? matchedMfg.name : item.manufacturer,
        manufacturerSlug: matchedMfg ? matchedMfg.slug : slugify(item.manufacturer),
        model: item.model || null,
        category: matchedCat ? matchedCat.name : item.category,
        categorySlug: matchedCat ? matchedCat.slug : slugify(item.category),
        subcategory: item.condition || 'Used Equipment',
        subcategorySlug: slugify(item.condition || 'used-equipment'),
        title: item.title,
        shortDescription,
        description: item.description,
        size: item.size ?? null,
        weight: null,
        powerRequirements: item.powerRequirements ?? null,
        btu: null,
        imageUrl: item.imageUrl ?? null,
        source: 'Used Equipment Inventory',
        sourceUrl: null,
        isEquipment: true,
        condition: 'used' as const,
        usedConditionLabel: item.condition,
        location: item.location,
        href: '/used-equipment',
      };
    });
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

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface SearchTermMatcher {
  raw: string;
  isWord: boolean;
  wordRegex: RegExp | null;
  subordinateRegex: RegExp | null;
}

function compileSearchTerms(q: string): SearchTermMatcher[] {
  const trimmed = q.trim().toLowerCase();
  if (!trimmed) return [];
  return trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const isWord = /^[a-z]{3,}$/.test(raw);
      const escaped = escapeRegex(raw);
      return {
        raw,
        isWord,
        wordRegex: isWord ? new RegExp(`\\b${escaped}`, 'i') : null,
        subordinateRegex: isWord
          ? new RegExp(
              `\\b(?:of|for|with|from|to)\\s+(?:your|a|an|the)\\s+(?:[a-z-]+\\s+){0,2}${escaped}`,
              'i'
            )
          : null,
      };
    });
}

function textMatchesTerm(text: string, matcher: SearchTermMatcher): boolean {
  if (!text) return false;
  if (matcher.wordRegex) {
    return matcher.wordRegex.test(text);
  }
  return text.toLowerCase().includes(matcher.raw);
}

function matchesPrimaryFields(product: Product, matchers: SearchTermMatcher[]): boolean {
  const item = product.itemNumber || '';
  const model = product.model || '';
  const mfg = product.manufacturer;
  const title = product.title;
  const sub = product.subcategory;
  const cat = product.category;

  return matchers.every((m) => {
    // Code / item / model exact or substring match always qualifies
    if (item.toLowerCase().includes(m.raw) || model.toLowerCase().includes(m.raw)) {
      return true;
    }
    if (textMatchesTerm(mfg, m) || textMatchesTerm(sub, m) || textMatchesTerm(cat, m)) {
      return true;
    }
    if (textMatchesTerm(title, m)) {
      // Exclude marketing-sentence titles where the keyword only appears as a subordinate
      // reference to another appliance (e.g. "Simplify the loading of your pressure fryer with this cold top unit")
      if (m.subordinateRegex && m.subordinateRegex.test(title)) {
        return false;
      }
      return true;
    }
    return false;
  });
}

function matchesAllFields(product: Product, matchers: SearchTermMatcher[]): boolean {
  const hay = `${product.itemNumber || ''} ${product.model || ''} ${product.manufacturer} ${product.category} ${product.subcategory} ${product.title} ${product.description}`;
  return matchers.every((m) => {
    if ((product.itemNumber || '').toLowerCase().includes(m.raw)) return true;
    if ((product.model || '').toLowerCase().includes(m.raw)) return true;
    return textMatchesTerm(hay, m);
  });
}

function scoreRelevance(product: Product, matchers: SearchTermMatcher[]): number {
  if (matchers.length === 0) return 0;
  let score = 0;
  const itemLower = (product.itemNumber || '').toLowerCase();
  const modelLower = (product.model || '').toLowerCase();
  const mfgLower = product.manufacturer.toLowerCase();
  const titleLower = product.title.toLowerCase();
  const subLower = product.subcategory.toLowerCase();
  const catLower = product.category.toLowerCase();
  const descLower = product.description.toLowerCase();

  for (const m of matchers) {
    const term = m.raw;
    if (itemLower === term || modelLower === term) score += 120;
    else if (itemLower.includes(term) || modelLower.includes(term)) score += 50;

    if (mfgLower === term) score += 45;
    else if (textMatchesTerm(mfgLower, m)) score += 22;

    if (subLower === term || subLower === `${term}s`) score += 50;
    else if (textMatchesTerm(subLower, m)) score += 38;

    if (textMatchesTerm(titleLower, m)) score += 30;
    if (textMatchesTerm(catLower, m)) score += 14;
    if (textMatchesTerm(descLower, m)) score += 4;
  }

  // Safe tie-breaker: prioritize primary equipment subcategories over accessories/parts
  // unless the user explicitly searched for accessories/parts/baskets.
  const queryWantsAccessories = matchers.some((m) =>
    /^(accessor|part|basket|filter|suppl|hose|connector|cover|rack)/i.test(m.raw)
  );
  if (!queryWantsAccessories && !/\b(accessories|parts|supplies|controls)\b/i.test(subLower)) {
    score += 6;
  }

  if (product.imageUrl) score += 3;
  return score;
}

function parseCsvParam(val: string): string[] {
  return val
    ? val
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : [];
}

function getFuelForProduct(p: Product): { electric: boolean; gas: boolean; manual: boolean } {
  return PRODUCT_FUEL.get(p.id) || getProductFuelTypes(p);
}

function getVoltagesForProduct(p: Product): string[] {
  return PRODUCT_VOLTAGES.get(p.id) || extractVoltages(p.powerRequirements);
}

export function queryProducts(params: ProductQueryParams = {}): ProductQueryResult {
  const {
    q = '',
    category = '',
    subcategory = '',
    manufacturer = '',
    availability = '',
    condition = '',
    fuelPower = '',
    voltage = '',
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
    usedItems = [],
  } = params;

  const matchers = compileSearchTerms(q);
  const mfgFilterList = parseCsvParam(manufacturer);
  const availabilityFilters = parseCsvParam(availability);
  const conditionFilters = parseCsvParam(condition);
  const fuelFilters = parseCsvParam(fuelPower);
  const voltageFilters = parseCsvParam(voltage).map((v) => v.toUpperCase());
  const catFilter = category.trim().toLowerCase();
  const subFilter = subcategory.trim().toLowerCase();
  const sizeQ = sizeQuery.trim().toLowerCase();
  const weightQ = weightQuery.trim().toLowerCase();

  // Build search-matched pools for New and Used separately so we can compute accurate facets
  const rawNewPool = includeUncategorized
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.categorySlug !== 'uncategorized');
  const rawUsedPool = usedItems;

  const filterBySearch = (pool: Product[]): Product[] => {
    if (matchers.length === 0) return pool;
    const primary = pool.filter((p) => matchesPrimaryFields(p, matchers));
    if (primary.length > 0) return primary;
    return pool.filter((p) => matchesAllFields(p, matchers));
  };

  const searchMatchedNew = filterBySearch(rawNewPool);
  const searchMatchedUsed = filterBySearch(rawUsedPool);

  // Determine which condition pools are active for results:
  // Default (no condition selected): New catalog products (preserving existing catalog behavior)
  // 'new': New catalog products
  // 'used': Active Used Equipment listings
  // both 'new' and 'used': Combined
  const includeNew = conditionFilters.length === 0 || conditionFilters.includes('new');
  const includeUsed = conditionFilters.includes('used');

  const matchesNonConditionFilters = (
    p: Product,
    opts?: { skipCategory?: boolean; skipSubcategory?: boolean; skipFuel?: boolean; skipVoltage?: boolean }
  ): boolean => {
    if (
      !opts?.skipCategory &&
      catFilter &&
      p.categorySlug !== catFilter &&
      p.category.toLowerCase() !== catFilter
    ) {
      return false;
    }
    if (
      !opts?.skipSubcategory &&
      subFilter &&
      p.subcategorySlug !== subFilter &&
      p.subcategory.toLowerCase() !== subFilter
    ) {
      return false;
    }
    if (
      mfgFilterList.length > 0 &&
      !mfgFilterList.includes(p.manufacturerSlug) &&
      !mfgFilterList.includes(p.manufacturer.toLowerCase())
    ) {
      return false;
    }
    // Availability: no default availability statuses are assigned; if filtered, no product matches until verified data exists
    if (availabilityFilters.length > 0) {
      return false;
    }
    if (!opts?.skipFuel && fuelFilters.length > 0) {
      const f = getFuelForProduct(p);
      const ok =
        (fuelFilters.includes('electric') && f.electric) ||
        (fuelFilters.includes('gas') && f.gas) ||
        (fuelFilters.includes('manual') && f.manual);
      if (!ok) return false;
    }
    if (!opts?.skipVoltage && voltageFilters.length > 0) {
      const volts = getVoltagesForProduct(p);
      if (!voltageFilters.some((vf) => volts.includes(vf))) return false;
    }
    if (hasPower && !p.powerRequirements) return false;
    if (hasBtu && !p.btu) return false;
    if (hasSize && !p.size) return false;
    if (hasWeight && !p.weight) return false;
    if (hasImage && !p.imageUrl) return false;
    if (equipmentOnly && !p.isEquipment) return false;
    if (sizeQ && !(p.size || '').toLowerCase().includes(sizeQ)) return false;
    if (weightQ && !(p.weight || '').toLowerCase().includes(weightQ)) return false;
    return true;
  };

  // Condition facet counts (respecting search + other active filters, independent of condition filter itself)
  const matchingNewCount = searchMatchedNew.filter((p) => matchesNonConditionFilters(p)).length;
  const matchingUsedCount = searchMatchedUsed.filter((p) => matchesNonConditionFilters(p)).length;

  const activePool: Product[] = [
    ...(includeNew ? searchMatchedNew : []),
    ...(includeUsed ? searchMatchedUsed : []),
  ];

  // Final filtered items
  const baseFiltered = activePool.filter((p) => matchesNonConditionFilters(p));

  // Category facet: ALWAYS include all 17 approved categories with counts
  // Count across activePool without the category filter itself so users can see & switch categories easily
  const catCountMap = new Map<string, number>();
  for (const p of activePool) {
    if (matchesNonConditionFilters(p, { skipCategory: true, skipSubcategory: true })) {
      catCountMap.set(p.categorySlug, (catCountMap.get(p.categorySlug) || 0) + 1);
    }
  }
  const categoryFacets = MERGED_CATEGORIES.map((c) => ({
    name: c.name,
    slug: c.slug,
    count: catCountMap.get(c.slug) || 0,
  }));

  // Brand facet: ALWAYS include all 22 approved brands with counts INDEPENDENT of current search results
  const manufacturerFacets = META.manufacturers.map((m) => ({
    name: m.name,
    slug: m.slug,
    count: m.count,
  }));

  // Subcategory facet: ONLY for the selected category, excluding subcategories with < 5 products
  let subcategoryFacets: { name: string; slug: string; count: number }[] = [];
  if (catFilter) {
    const selectedCatMeta = MERGED_CATEGORIES.find(
      (c) => c.slug === catFilter || c.name.toLowerCase() === catFilter
    );
    if (selectedCatMeta) {
      const subCountMap = new Map<string, number>();
      for (const p of activePool) {
        if (matchesNonConditionFilters(p, { skipSubcategory: true })) {
          if (isVisibleSubcategory(p.categorySlug, p.subcategorySlug)) {
            subCountMap.set(p.subcategorySlug, (subCountMap.get(p.subcategorySlug) || 0) + 1);
          }
        }
      }
      subcategoryFacets = selectedCatMeta.subcategories.map((sub) => ({
        name: sub.name,
        slug: sub.slug,
        count: subCountMap.get(sub.slug) || 0,
      }));
    }
  }

  // Fuel/Power, Voltage & Attribute facets from baseFiltered
  const fuelPowerFacets = { electric: 0, gas: 0, manual: 0 };
  const voltageCountMap = new Map<string, number>();
  const attributes = {
    hasPower: 0,
    hasBtu: 0,
    hasSize: 0,
    hasWeight: 0,
    hasImage: 0,
  };

  for (const p of baseFiltered) {
    const f = getFuelForProduct(p);
    if (f.electric) fuelPowerFacets.electric++;
    if (f.gas) fuelPowerFacets.gas++;
    if (f.manual) fuelPowerFacets.manual++;

    for (const v of getVoltagesForProduct(p)) {
      voltageCountMap.set(v, (voltageCountMap.get(v) || 0) + 1);
    }

    if (p.powerRequirements) attributes.hasPower++;
    if (p.btu) attributes.hasBtu++;
    if (p.size) attributes.hasSize++;
    if (p.weight) attributes.hasWeight++;
    if (p.imageUrl) attributes.hasImage++;
  }

  // Always include catalog voltages so Voltage options remain visible even on 0 results
  const voltageFacets = ORDERED_CATALOG_VOLTAGES.map((value) => ({
    value,
    count: voltageCountMap.get(value) || 0,
  }));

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
    if (matchers.length > 0) {
      sorted.sort((a, b) => scoreRelevance(b, matchers) - scoreRelevance(a, matchers));
    } else {
      sorted.sort((a, b) => {
        const aScore =
          (a.imageUrl ? 4 : 0) +
          (a.model ? 2 : 0) +
          (a.powerRequirements || a.btu ? 2 : 0) +
          (a.size ? 1 : 0);
        const bScore =
          (b.imageUrl ? 4 : 0) +
          (b.model ? 2 : 0) +
          (b.powerRequirements || b.btu ? 2 : 0) +
          (b.size ? 1 : 0);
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
      manufacturers: manufacturerFacets,
      categories: categoryFacets,
      subcategories: subcategoryFacets,
      availability: {
        inStock: 0,
        specialOrder: 0,
      },
      condition: {
        new: matchingNewCount,
        used: matchingUsedCount,
      },
      fuelPower: fuelPowerFacets,
      voltages: voltageFacets,
      attributes,
    },
  };
}
