import type { MetadataRoute } from 'next';
import { getCategories, getManufacturers } from '@/lib/catalog';
import { GUIDES } from '@/data/guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.SITE_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/shop',
    '/brands',
    '/restaurants',
    '/used-equipment',
    '/dishwasher-rental',
    '/locations',
    '/request-a-quote',
    '/financing',
    '/warranty',
    '/about',
    '/contact',
    '/faq',
    '/guides',
    '/account',
    '/cart',
    '/privacy-policy',
    '/terms-and-conditions',
    '/shipping-policy',
    '/returns-policy',
    '/warranty-policy',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === '' || route === '/shop' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  for (const cat of getCategories()) {
    entries.push({
      url: `${baseUrl}/category/${cat.slug}`,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  for (const mfg of getManufacturers()) {
    entries.push({
      url: `${baseUrl}/brands/${mfg.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const guide of GUIDES) {
    entries.push({
      url: `${baseUrl}/guides/${guide.slug}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  return entries;
}
