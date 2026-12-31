import type { MetadataRoute } from 'next';
import { CREATOR_GUIDES } from '@/data/guides';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://zivanahub.com').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/marketplace`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/how-it-works`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    ...CREATOR_GUIDES.map((g) => ({
      url: `${SITE_URL}/blog/${g.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/library`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/signup`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  // Include active public creator storefronts from the live API when available
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_INTERNAL_URL;
  if (apiUrl && apiUrl.startsWith('http')) {
    try {
      const base = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl.replace(/\/$/, '')}/api`;
      const res = await fetch(`${base}/storefront/marketplace/all`, {
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const json = (await res.json()) as { items?: { storeHandle?: string; slug?: string }[] };
        const handles = new Set<string>();
        for (const item of json.items || []) {
          if (item.storeHandle) handles.add(item.storeHandle);
        }
        const storeEntries: MetadataRoute.Sitemap = Array.from(handles).map((handle) => ({
          url: `${SITE_URL}/${handle}`,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.8,
        }));
        return [...staticRoutes, ...storeEntries];
      }
    } catch {
      // Fall back to static routes if API is unreachable during build
    }
  }

  return staticRoutes;
}
