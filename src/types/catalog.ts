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
    attributes: {
      hasPower: number;
      hasBtu: number;
      hasSize: number;
      hasWeight: number;
      hasImage: number;
    };
  };
}
