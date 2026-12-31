import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://zivanahub.com').replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/products',
          '/payments',
          '/sales',
          '/sales-pages',
          '/customers',
          '/storefront',
          '/growth',
          '/fan-support',
          '/referrals',
          '/milestones',
          '/connected-tools',
          '/settings',
          '/launchpad',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
