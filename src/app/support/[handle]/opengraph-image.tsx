import { ImageResponse } from 'next/og';

export const alt = 'Support Creator on ZivanaHub';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface SupportOgData {
  creator: {
    fullName: string;
    studioName: string;
    storeBio?: string;
    handle: string;
  };
}

async function fetchCreator(handle: string) {
  try {
    const res = await fetch(`${API_BASE}/storefront/${encodeURIComponent(handle)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as SupportOgData;
      return {
        handle: data.creator.handle || handle,
        studioName: data.creator.studioName || data.creator.fullName || handle,
        fullName: data.creator.fullName || data.creator.studioName || handle,
        bio:
          data.creator.storeBio ||
          `Send direct Fan Support to ${data.creator.studioName || handle} on ZivanaHub.`,
      };
    }
  } catch {
    // fallback below
  }

  const pretty = handle
    .split(/[-._]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    handle,
    studioName: pretty || 'ZivanaHub Creator',
    fullName: pretty || 'ZivanaHub Creator',
    bio: 'Send direct appreciation via Card, Bank Transfer, or USSD on ZivanaHub.',
  };
}

export default async function FanSupportOpenGraphImage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const creator = await fetchCreator(handle);
  const initials =
    creator.studioName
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
          backgroundColor: '#FAF8F3',
          padding: '54px 64px',
          color: '#0B1628',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: ZivanaHub Brand + Support Link Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: '#0B1628',
                color: '#14B8A6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 800,
              }}
            >
              Z
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: '24px', fontWeight: 800 }}>
                <span>Zivana</span>
                <span style={{ color: '#0D9488' }}>Hub</span>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  color: '#64748B',
                }}
              >
                FAN SUPPORT · SHOW LOVE
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E2D9',
              borderRadius: '999px',
              padding: '10px 22px',
              fontSize: '19px',
              color: '#334155',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: '#0D9488',
              }}
            />
            <span>zivanahub.com/support/{creator.handle}</span>
          </div>
        </div>

        {/* Center Row: Avatar + Title + Bio */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
          <div
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '28px',
              backgroundColor: '#0B1628',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px',
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              maxWidth: '880px',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '54px',
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                color: '#0B1628',
              }}
            >
              <span>Support </span>
              <span style={{ color: '#0D9488', marginLeft: '14px' }}>{creator.studioName}</span>
            </div>

            <p
              style={{
                fontSize: '25px',
                lineHeight: 1.38,
                color: '#475569',
                margin: 0,
              }}
            >
              {creator.bio.slice(0, 120)}
            </p>
          </div>
        </div>

        {/* Bottom Row: Payment Rails + CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #E5E2D9',
            paddingTop: '26px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', fontSize: '20px', color: '#334155', fontWeight: 600 }}>
            <span>Direct Creator Support</span>
            <span style={{ color: '#CBD5E1' }}>•</span>
            <span>Card · Bank Transfer · USSD</span>
            <span style={{ color: '#CBD5E1' }}>•</span>
            <span>Secured by Paystack</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#0B1628',
              color: '#FFFFFF',
              fontSize: '20px',
              fontWeight: 700,
              padding: '15px 28px',
              borderRadius: '14px',
            }}
          >
            Send Fan Support →
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
