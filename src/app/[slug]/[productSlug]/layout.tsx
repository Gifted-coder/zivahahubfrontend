import type { Metadata } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}): Promise<Metadata> {
  const { slug, productSlug } = await params;
  let title = 'Digital product on ZivanaHub';
  let description = 'Instant delivery, secure Paystack checkout.';
  let studio = slug;

  try {
    const res = await fetch(
      `${API_BASE}/storefront/${encodeURIComponent(slug)}/product/${encodeURIComponent(productSlug)}?currency=NGN`,
      { cache: 'no-store' },
    );
    if (res.ok) {
      const d = await res.json();
      title = d.product.title;
      description = String(d.product.description || description).slice(0, 180);
      studio = d.creator.studioName;
    }
  } catch {
    // fallback metadata
  }

  return {
    title: `${title} — ${studio}`,
    description,
    openGraph: {
      title: `${title} by ${studio}`,
      description,
      url: `https://zivanahub.com/${slug}/${productSlug}`,
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: `${title} by ${studio}`, description },
  };
}

export default function ProductSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
