export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'bakery-and-pizza-equipment': '/images/categories/bakery-and-pizza-equipment.avif',
  'cleaning-products': '/images/categories/cleaning-products.webp',
  'coffee-tea-and-beverage': '/images/categories/coffee-tea-and-beverage.avif',
  'commercial-sinks-and-accessories': '/images/categories/commercial-sinks-and-accessories.webp',
  'cooking-equipment': '/images/categories/cooking-equipment.webp',
  'dishwashing-and-warewashing': '/images/categories/dishwashing-and-warewashing.avif',
  'food-products-and-ingredients': '/images/categories/food-products-and-ingredients.webp',
  'food-warmers-and-accessories': '/images/categories/food-warmers-and-accessories.png',
  'furniture': '/images/categories/furniture.jpg',
  'ice-machines': '/images/categories/ice-machines.jpg',
  'packaging-equipment': '/images/categories/packaging-equipment.avif',
  'preparation-equipment': '/images/categories/preparation-equipment.avif',
  'refrigeration-and-freezing': '/images/categories/refrigeration-and-freezing.webp',
  'smallwares': '/images/categories/smallwares.jpg',
  'stainless-steel-work-tables': '/images/categories/stainless-steel-work-tables.jpg',
  'storage-shelving-and-cabinets': '/images/categories/storage-shelving-and-cabinets.webp',
  'ventilation': '/images/categories/ventilation.jpg',
};

export function getCategoryImage(slug: string, fallbackUrl?: string | null): string | null {
  return CATEGORY_IMAGE_MAP[slug] ?? fallbackUrl ?? null;
}
