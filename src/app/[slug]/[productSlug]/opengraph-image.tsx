import { ImageResponse } from 'next/og';

export const alt = 'ZivanaHub Product';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchProduct(handle: string, productSlug: string) {
  try {
    const res = await fetch(
      `${API_BASE}/storefront/${encodeURIComponent(handle)}/product/${encodeURIComponent(productSlug)}?currency=NGN`,
      { cache: 'no-store' },
    );
    if (res.ok) {
      const d = await res.json();
      return {
        title: String(d.product.title),
        format: String(d.product.format),
        studio: String(d.creator.studioName),
        price:
          d.product.priceNgn > 0
            ? `${d.product.pwyw ? 'From ' : ''}₦${Math.round(d.product.priceNgn).toLocaleString('en-NG')}`
            : 'Free',
        rating: d.product.ratingAvg as number | null,
        reviews: Number(d.product.reviewCount || 0),
      };
    }
  } catch {
    // fallback below
  }
  return {
    title: 'Digital product on ZivanaHub',
    format: 'Digital Product',
    studio: handle,
    price: 'Instant checkout',
    rating: null as number | null,
    reviews: 0,
  };
}

export default async function ProductOgImage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const { slug, productSlug } = await params;
  const p = await fetchProduct(slug, productSlug);

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF8F3',
          padding: '56px 64px',
          color: '#0B1628',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', fontSize: '26px', fontWeight: 800 }}>
            <span>Zivana</span>
            <span style={{ color: '#0D9488' }}>Hub</span>
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E2D9',
              borderRadius: '999px',
              padding: '10px 22px',
              fontSize: '19px',
              fontWeight: 600,
              color: '#334155',
            }}
          >
            {p.format}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              maxWidth: '1000px',
            }}
          >
            {p.title.slice(0, 80)}
          </div>
          <div style={{ display: 'flex', fontSize: '28px', color: '#475569' }}>
            by {p.studio}
            {p.rating !== null ? `  ·  ★ ${p.rating} (${p.reviews} verified)` : ''}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #E5E2D9',
            paddingTop: '26px',
          }}
        >
          <div style={{ display: 'flex', fontSize: '44px', fontWeight: 800, color: '#0D9488' }}>
            {p.price}
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: '#0B1628',
              color: '#FFFFFF',
              fontSize: '22px',
              fontWeight: 700,
              padding: '16px 30px',
              borderRadius: '14px',
            }}
          >
            Get it on ZivanaHub →
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
