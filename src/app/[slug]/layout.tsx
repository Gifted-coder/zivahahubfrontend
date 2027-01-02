import type { Metadata } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  let studioName = slug
    .split(/[-._]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  let bio = `Explore digital products, courses, and paid communities by ${studioName} on ZivanaHub.`;

  try {
    const res = await fetch(`${API_BASE}/storefront/${encodeURIComponent(slug)}?currency=NGN`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.creator?.studioName) studioName = data.creator.studioName;
      if (data?.creator?.storeBio) bio = data.creator.storeBio;
    }
  } catch {
    // Fallback metadata
  }

  return {
    title: `${studioName} — Official Storefront | ZivanaHub`,
    description: bio,
    openGraph: {
      title: `${studioName} — Official Storefront on ZivanaHub`,
      description: `${bio} Instant digital delivery in NGN, USD, GBP, GHS, KES, ZAR & EUR.`,
      url: `/${slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${studioName} — Official Storefront on ZivanaHub`,
      description: bio,
    },
  };
}

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
