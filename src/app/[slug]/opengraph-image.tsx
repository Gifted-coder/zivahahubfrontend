import { ImageResponse } from 'next/og';

export const alt = 'ZivanaHub Creator Storefront';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface StorefrontOgData {
  creator: {
    fullName: string;
    studioName: string;
    storeBio?: string;
    handle: string;
    productsCount: number;
  };
  products: { priceNgn: number }[];
}

async function fetchStorefront(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/storefront/${encodeURIComponent(slug)}?currency=NGN`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as StorefrontOgData;
      const prices = (data.products || []).map((p) => p.priceNgn).filter((n) => n > 0);
      const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
      return {
        handle: data.creator.handle || slug,
        displayName: data.creator.studioName || data.creator.fullName || slug,
        tagline:
          data.creator.storeBio ||
          'Digital products, courses & paid communities — delivered instantly.',
        productCount: data.creator.productsCount ?? data.products?.length ?? 0,
        startingPrice: minPrice > 0 ? `₦${Math.round(minPrice).toLocaleString('en-NG')}` : 'Free',
      };
    }
  } catch {
    // Fallback below
  }

  const pretty = slug
    .split(/[-._]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    handle: slug,
    displayName: pretty || 'ZivanaHub Creator',
    tagline: 'Digital products, courses, bookings & paid communities on ZivanaHub.',
    productCount: 0,
    startingPrice: 'Instant Checkout',
  };
}

export default async function CreatorOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const creator = await fetchStorefront(slug);
  const initials = creator.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0] || '')
    .join('')
    .toUpperCase() || 'ZH';

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#061326',
          backgroundImage:
            'radial-gradient(circle at 85% 20%, rgba(16, 185, 129, 0.24) 0%, transparent 48%), radial-gradient(circle at 15% 90%, rgba(13, 148, 136, 0.16) 0%, transparent 45%)',
          padding: '54px 64px',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: Brand + Live URL Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <svg width="48" height="48" viewBox="0 0 120 120" fill="none">
              <defs>
                <linearGradient
                  id="og-swoosh"
                  x1="22"
                  y1="92"
                  x2="102"
                  y2="54"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#044E5C" />
                  <stop offset="45%" stopColor="#099E8E" />
                  <stop offset="100%" stopColor="#08F2B0" />
                </linearGradient>
              </defs>
              <rect
                x="2"
                y="2"
                width="116"
                height="116"
                rx="28"
                fill="#051336"
                stroke="#10B981"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <path
                d="M36 27H86C94.5 27 99 35.5 93.2 42.2L51.5 76.5H99L88.5 91.5C86.2 94.6 82.6 96.5 78.7 96.5H23C23.5 84 31.5 73.5 43.5 64L68.5 44H27L35.2 31.2C36.8 28.6 39.6 27 42.6 27H36Z"
                fill="#FFFFFF"
              />
              <path
                d="M23 96C23.8 75 43.5 61 73.5 60.5C86.5 60.3 95.5 57.5 102 52.5C100.2 71.5 86.5 79.5 64 79.5C43 79.5 30.5 84.5 23 96Z"
                fill="url(#og-swoosh)"
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  fontSize: '26px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                }}
              >
                <span>Zivana</span>
                <span style={{ color: '#10B981' }}>Hub</span>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.24em',
                  color: '#10B981',
                }}
              >
                CREATOR STUDIO
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.07)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: '999px',
              padding: '10px 22px',
              fontSize: '20px',
              color: '#CBD5E1',
            }}
          >
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: '#10B981',
              }}
            />
            <span>zivanahub.com/{creator.handle}</span>
          </div>
        </div>

        {/* Center Row: Creator Monogram + Studio Name + Tagline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
          <div
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '32px',
              backgroundColor: '#0F2942',
              border: '3px solid #10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px',
              fontWeight: 800,
              color: '#10B981',
              flexShrink: 0,
            }}
          >
            {initials}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxWidth: '880px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '52px',
                  fontWeight: 800,
                  lineHeight: 1.08,
                  letterSpacing: '-0.02em',
                }}
              >
                {creator.displayName}
              </span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(16, 185, 129, 0.45)',
                  color: '#34D399',
                  fontSize: '18px',
                  fontWeight: 700,
                  padding: '6px 14px',
                  borderRadius: '999px',
                }}
              >
                ✓ Verified Creator
              </div>
            </div>

            <p
              style={{
                fontSize: '25px',
                lineHeight: 1.35,
                color: '#94A3B8',
                margin: 0,
              }}
            >
              {creator.tagline.slice(0, 120)}
            </p>
          </div>
        </div>

        {/* Bottom Row: Live Stats + CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            paddingTop: '26px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '34px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#64748B', fontWeight: 700 }}>
                DIGITAL RELEASES
              </span>
              <span style={{ fontSize: '24px', fontWeight: 800 }}>
                {creator.productCount > 0 ? `${creator.productCount} Available` : 'Live Catalog'}
              </span>
            </div>

            <div
              style={{
                width: '1px',
                height: '36px',
                backgroundColor: 'rgba(255,255,255,0.12)',
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#64748B', fontWeight: 700 }}>
                STARTING FROM
              </span>
              <span style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>
                {creator.startingPrice}
              </span>
            </div>

            <div
              style={{
                width: '1px',
                height: '36px',
                backgroundColor: 'rgba(255,255,255,0.12)',
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#64748B', fontWeight: 700 }}>
                INSTANT CHECKOUT
              </span>
              <span style={{ fontSize: '22px', fontWeight: 700 }}>NGN · USD · GBP · GHS · KES · ZAR · EUR</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#10B981',
              color: '#051336',
              fontSize: '21px',
              fontWeight: 800,
              padding: '15px 28px',
              borderRadius: '14px',
            }}
          >
            Visit Storefront →
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
