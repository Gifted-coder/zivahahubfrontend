import type { Metadata } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;

  let studioName = handle
    .split(/[-._]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  let bio = `Send direct Fan Support to ${studioName} on ZivanaHub via Card, Bank Transfer, or USSD.`;

  try {
    const res = await fetch(`${API_BASE}/storefront/${encodeURIComponent(handle)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.creator?.studioName) studioName = data.creator.studioName;
      if (data?.creator?.storeBio) bio = data.creator.storeBio;
    }
  } catch {
    // use fallback
  }

  return {
    title: `Support ${studioName} — Fan Support`,
    description: bio,
    openGraph: {
      title: `Support ${studioName} on ZivanaHub`,
      description: bio,
      url: `https://zivanahub.com/support/${handle}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `Support ${studioName} on ZivanaHub`,
      description: bio,
    },
  };
}

export default function SupportHandleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
