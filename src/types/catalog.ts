export interface Product {
  id: string;
  slug: string;
  itemNumber: string | null;
  manufacturer: string;
  manufacturerSlug: string;
  model: string | null;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  title: string;
  shortDescription: string;
  description: string;
  size: string | null;
  weight: string | null;
  powerRequirements: string | null;
  btu: string | null;
  imageUrl: string | null;
  source: string | null;
  sourceUrl: string | null;
  isEquipment: boolean;
  // Optional runtime fields (e.g. for active Used Equipment listings)
  condition?: 'new' | 'used';
  usedConditionLabel?: string;
  location?: string;
  href?: string;
}

export interface SubcategoryMeta {
  name: string;
  slug: string;
  count: number;
  imageUrl: string | null;
}

export interface CategoryMeta {
  name: string;
  slug: string;
  count: number;
  imageUrl: string | null;
  subcategories: SubcategoryMeta[];
}

export interface ManufacturerMeta {
  name: string;
  slug: string;
  count: number;
  categories: string[];
  sampleImageUrl: string | null;
}

export interface CatalogMeta {
  generatedAt: string;
  totalProducts: number;
  categorizedProducts: number;
  uncategorizedCount: number;
  categories: CategoryMeta[];
  manufacturers: ManufacturerMeta[];
  featuredIds: string[];
}

export interface ProductQueryParams {
  q?: string;
  category?: string; // slug or exact name
  subcategory?: string; // slug or exact name
  manufacturer?: string; // slug or comma-separated slugs
  availability?: string; // 'in-stock' | 'special-order' (or comma-separated)
  condition?: string; // 'new' | 'used' (or comma-separated)
  fuelPower?: string; // 'electric' | 'gas' | 'manual' (or comma-separated)
  voltage?: string; // e.g. '120V', '208V' (or comma-separated)
  hasPower?: boolean;
  hasBtu?: boolean;
  hasSize?: boolean;
  hasWeight?: boolean;
  hasImage?: boolean;
  sizeQuery?: string;
  weightQuery?: string;
  equipmentOnly?: boolean;
  sort?: 'relevance' | 'title-asc' | 'title-desc' | 'manufacturer-asc' | 'item-asc';
  page?: number;
  pageSize?: number;
  includeUncategorized?: boolean;
  usedItems?: Product[];
}

export interface ProductQueryResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: {
    manufacturers: { name: string; slug: string; count: number }[];
    categories: { name: string; slug: string; count: number }[];
    subcategories: { name: string; slug: string; count: number }[];
    availability: {
      inStock: number;
      specialOrder: number;
    };
    condition: {
      new: number;
      used: number;
    };
    fuelPower: {
      electric: number;
      gas: number;
      manual: number;
    };
    voltages: { value: string; count: number }[];
    attributes: {
      hasPower: number;
      hasBtu: number;
      hasSize: number;
      hasWeight: number;
      hasImage: number;
    };
  };
}
