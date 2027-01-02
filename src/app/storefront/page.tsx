'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Monitor,
  Save,
  Smartphone,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { API_BASE, apiFetch, formatCompactMoney, getAuthToken, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import {
  BentoStorefrontView,
  MinimalBioStorefrontView,
  NoirStorefrontView,
  StorefrontThemeProps,
  ThemeProduct,
} from '@/components/StorefrontThemeViews';

const ACCENT_PRESETS = [
  { id: 'navy', label: 'Navy', hex: '#001F3F', hover: '#00152B' },
  { id: 'emerald', label: 'Emerald', hex: '#0F6B50', hover: '#0A513C' },
  { id: 'amber', label: 'Amber', hex: '#D97736', hover: '#B85F24' },
  { id: 'ink', label: 'Ink', hex: '#16191D', hover: '#000000' },
] as const;

const THEME_PRESETS = [
  {
    id: 'editorial',
    name: 'Editorial',
    tagline: 'Warm magazine hero & airy grid',
    bg: '#FAF8F3',
    cardBg: '#FFFFFF',
    dark: false,
  },
  {
    id: 'bento',
    name: 'Bold Banner',
    tagline: 'Full-bleed colored hero & bento shop',
    bg: '#F7F6F2',
    cardBg: '#FFFFFF',
    dark: false,
  },
  {
    id: 'minimal',
    name: 'Minimal Bio',
    tagline: 'Centered link-in-bio & stacked rows',
    bg: '#FFFFFF',
    cardBg: '#FAF9F6',
    dark: false,
  },
  {
    id: 'noir',
    name: 'Studio Noir',
    tagline: 'Sleek dark obsidian & glass cards',
    bg: '#0B101B',
    cardBg: '#131B2E',
    dark: true,
  },
] as const;

interface PreviewProduct {
  id: string;
  title: string;
  format: string;
  priceNgn: number;
  coverUrl?: string | null;
}

interface StorefrontConfig {
  studioName: string;
  handle: string;
  storeSlug: string;
  storeBio: string;
  storeTagline: string;
  storeLogoUrl: string;
  storeHeroImageUrl: string;
  storeEmail: string;
  storeLocation: string;
  storeInstagram: string;
  storeTwitter: string;
  storeAccent: string;
  storeTheme: string;
  storePublic: boolean;
  showSalesCount: boolean;
  customDomain: string;
  totalSales: number;
  previewProducts: PreviewProduct[];
}

export default function StorefrontCustomizerPage() {
  const { notify } = useApp();
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [dragOverLogo, setDragOverLogo] = useState(false);
  const [dragOverHero, setDragOverHero] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [config, setConfig] = useState<StorefrontConfig>({
    studioName: 'My ZivanaHub Studio',
    handle: 'kemi',
    storeSlug: 'zivanahub.com/kemi',
    storeBio: 'Digital products, courses & communities built for creators.',
    storeTagline: '',
    storeLogoUrl: '',
    storeHeroImageUrl: '',
    storeEmail: '',
    storeLocation: '',
    storeInstagram: '',
    storeTwitter: '',
    storeAccent: 'navy',
    storeTheme: 'editorial',
    storePublic: true,
    showSalesCount: true,
    customDomain: '',
    totalSales: 0,
    previewProducts: [],
  });

  const loadConfig = useCallback(async () => {
    try {
      const res = await apiFetch<StorefrontConfig>('/workspace/storefront');
      setConfig(res);
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const activeAccent =
    ACCENT_PRESETS.find((a) => a.id === config.storeAccent) || ACCENT_PRESETS[0];

  const cleanHandle =
    config.handle
      .toLowerCase()
      .replace(/[^a-z0-9.-]+/g, '')
      .replace(/(^[.-]+|[.-]+$)/g, '') || 'studio';

  const initials = (config.studioName || 'ZH')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const uploadBrandImage = async (file: File, target: 'logo' | 'hero') => {
    if (target === 'logo') setUploadingLogo(true);
    else setUploadingHero(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/products/upload?kind=cover`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = (await res.json()) as { coverUrl?: string };
      if (data.coverUrl) {
        setConfig((prev) =>
          target === 'logo'
            ? { ...prev, storeLogoUrl: data.coverUrl! }
            : { ...prev, storeHeroImageUrl: data.coverUrl! },
        );
        notify(target === 'logo' ? 'Store logo uploaded!' : 'Hero banner image uploaded!');
      }
    } catch {
      notify('Image upload failed');
    } finally {
      if (target === 'logo') setUploadingLogo(false);
      else setUploadingHero(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch<Partial<StorefrontConfig>>('/workspace/storefront', {
        method: 'PATCH',
        body: JSON.stringify({
          studioName: config.studioName,
          handle: cleanHandle,
          storeBio: config.storeBio,
          storeTagline: config.storeTagline,
          storeLogoUrl: config.storeLogoUrl,
          storeHeroImageUrl: config.storeHeroImageUrl,
          storeEmail: config.storeEmail,
          storeLocation: config.storeLocation,
          storeInstagram: config.storeInstagram,
          storeTwitter: config.storeTwitter,
          storeAccent: config.storeAccent,
          storeTheme: config.storeTheme,
          storePublic: config.storePublic,
          showSalesCount: config.showSalesCount,
          customDomain: config.customDomain,
        }),
      });
      setConfig((prev) => ({ ...prev, ...updated }));
      window.dispatchEvent(new Event('zivanahub:profile-updated'));
      notify('Storefront changes saved and live!');
    } catch {
      notify('Could not save storefront — handle may already be taken');
    } finally {
      setSaving(false);
    }
  };

  const apiOrigin = API_BASE.replace(/\/api$/, '');

  const previewThemeProducts: ThemeProduct[] = config.previewProducts.map((p, idx) => ({
    id: p.id,
    title: p.title,
    slug: p.id,
    format: p.format,
    category: p.format,
    group: 'Featured',
    priceNgn: p.priceNgn,
    price: p.priceNgn,
    salesCount: Math.max(1, config.totalSales),
    featured: idx === 0,
    deliveryType: 'Instant Download',
    description: `Instant digital access from ${config.studioName || 'your studio'}.`,
    coverUrl: p.coverUrl || null,
  }));

  const previewFormats = ['All', ...Array.from(new Set(previewThemeProducts.map((p) => p.format)))];
  const noop = () => {};

  const liveThemeProps: StorefrontThemeProps = {
    creator: {
      fullName: config.studioName || 'Your Studio',
      role: 'Verified Creator',
      studioName: config.studioName || 'Your Studio',
      storeSlug: `zivanahub.com/${cleanHandle}`,
      storeBio: config.storeBio,
      storeTagline: config.storeTagline,
      storeLogoUrl: config.storeLogoUrl,
      storeHeroImageUrl: config.storeHeroImageUrl,
      storeEmail: config.storeEmail,
      storeLocation: config.storeLocation,
      storeInstagram: config.storeInstagram,
      storeTwitter: config.storeTwitter,
      storeAccent: config.storeAccent,
      storeTheme: config.storeTheme,
      showSalesCount: config.showSalesCount,
      handle: cleanHandle,
      totalSales: config.totalSales,
      productsCount: previewThemeProducts.length,
    },
    products: previewThemeProducts,
    visibleProducts: previewThemeProducts,
    featuredProduct: previewThemeProducts[0] || null,
    formats: previewFormats,
    selectedFormat: 'All',
    setSelectedFormat: noop,
    currency: 'NGN',
    setCurrency: noop,
    accentColor: activeAccent.hex,
    initials: initials || 'ZH',
    totalCartItems: 0,
    onOpenCart: noop,
    onOpenDetail: noop,
    onAddToCart: noop,
    onBuyNow: noop,
  };

  const renderFullThemePreview = () => {
    if (config.storeTheme === 'bento') {
      return <BentoStorefrontView {...liveThemeProps} />;
    }
    if (config.storeTheme === 'minimal') {
      return <MinimalBioStorefrontView {...liveThemeProps} />;
    }
    if (config.storeTheme === 'noir') {
      return <NoirStorefrontView {...liveThemeProps} />;
    }

    // Editorial full preview
    return (
      <div className="min-h-full bg-[#FAF8F3] text-[#141D38]">
        <header className="border-b border-[#EAE4D7] bg-[#FAF8F3] px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {config.storeLogoUrl ? (
              <img
                src={resolveAssetUrl(config.storeLogoUrl) || ''}
                alt={config.studioName}
                className="h-8 w-8 rounded-full object-cover border border-[#E6DEC8]"
              />
            ) : (
              <span
                className="h-8 w-8 rounded-full text-white text-xs font-extrabold flex items-center justify-center"
                style={{ backgroundColor: activeAccent.hex }}
              >
                {initials || 'ZH'}
              </span>
            )}
            <span className="font-extrabold text-sm">{config.studioName || 'Your Studio'}</span>
            <BadgeCheck className="h-4 w-4" style={{ color: activeAccent.hex }} />
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-[#525D73]">
            <span>Shop</span>
            <span>About</span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#E6DEC8] text-[#141D38]">
              Cart
            </span>
          </div>
        </header>

        {config.storeHeroImageUrl && (
          <div className="max-w-5xl mx-auto px-6 pt-6">
            <div
              className="h-44 rounded-3xl bg-cover bg-center border border-[#EAE4D7]"
              style={{ backgroundImage: `url(${resolveAssetUrl(config.storeHeroImageUrl)})` }}
            />
          </div>
        )}

        <section className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-12 gap-8 items-center">
          <div className="col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DEC8] text-[11px] font-semibold text-[#525D73]">
              <span className="h-2 w-2 rounded-full bg-[#D97736]" />
              {config.storeLocation ? `${config.storeLocation} · Verified` : 'Verified on ZivanaHub'}
            </span>
            <h2 className="text-4xl font-extrabold tracking-tight leading-tight text-[#141D38]">
              {config.storeTagline || (
                <>
                  {config.studioName || 'Your Studio'} <span className="italic">digital shop.</span>
                </>
              )}
            </h2>
            <p className="text-sm text-[#525D73] leading-relaxed">
              {config.storeBio || 'Your creator bio appears here.'}
            </p>
            <div className="flex gap-3 pt-1">
              <span
                className="px-5 py-2.5 rounded-full text-white text-xs font-bold"
                style={{ backgroundColor: activeAccent.hex }}
              >
                Browse the shop ↓
              </span>
              <span className="px-5 py-2.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-semibold">
                About the studio
              </span>
            </div>
            {config.showSalesCount && (
              <div className="pt-4 border-t border-[#EAE4D7] flex gap-8 text-xs">
                <div>
                  <p className="text-[#8C9098]">Verified buyers</p>
                  <p className="text-base font-extrabold">{config.totalSales}</p>
                </div>
                <div>
                  <p className="text-[#8C9098]">Products</p>
                  <p className="text-base font-extrabold">{previewThemeProducts.length}</p>
                </div>
                <div>
                  <p className="text-[#8C9098]">Delivery</p>
                  <p className="text-base font-extrabold">Instant</p>
                </div>
              </div>
            )}
          </div>

          <div className="col-span-5">
            {previewThemeProducts[0] ? (
              <div className="rounded-3xl bg-[#0B1628] text-white p-5 space-y-3 shadow-xl">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                  Featured · {previewThemeProducts[0].format}
                </span>
                <p className="text-lg font-bold leading-snug">{previewThemeProducts[0].title}</p>
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="font-mono font-extrabold text-base">
                    {formatCompactMoney(previewThemeProducts[0].priceNgn, 'NGN')}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-[10.5px] font-extrabold">
                    View details ↗
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-[#0B1628] text-white p-8 text-center">
                <p className="text-sm font-bold">New releases coming soon.</p>
              </div>
            )}
          </div>
        </section>

        <section className="border-t border-[#EAE4D7] px-6 py-10 max-w-5xl mx-auto">
          <h3 className="text-xl font-extrabold mb-5">Pick a release. Start today.</h3>
          <div className="grid grid-cols-3 gap-4">
            {previewThemeProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-[#EAE4D7] overflow-hidden"
              >
                <div
                  className="h-28 bg-cover bg-center"
                  style={
                    p.coverUrl
                      ? { backgroundImage: `url(${resolveAssetUrl(p.coverUrl)})` }
                      : {
                          background: `linear-gradient(135deg, ${activeAccent.hex}25, ${activeAccent.hex}66)`,
                        }
                  }
                />
                <div className="p-3.5">
                  <p className="text-xs font-bold truncate">{p.title}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-[#8C9098] text-[10.5px]">{p.format}</span>
                    <span className="font-mono font-bold">
                      {formatCompactMoney(p.priceNgn, 'NGN')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Your <span className="ed-dash-accent">Storefront.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Everything buyers see at{' '}
            <span className="font-mono font-semibold text-[#16191D]">
              {cleanHandle}.zivanahub.com
            </span>
            . Changes go live as soon as you save.
          </p>
        </div>

        <Link
          href={`/${cleanHandle}`}
          className="zivana-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#16191D] hover:border-[#001F3F]/40 transition self-start"
        >
          Open storefront
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls */}
        <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
          {/* Store Details */}
          <div className="zivana-card p-6 space-y-4">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Store details</h2>
              <p className="text-xs text-[#64686F]">
                The name, link and bio buyers see first.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Store name
              </label>
              <input
                type="text"
                value={config.studioName}
                onChange={(e) => setConfig({ ...config, studioName: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Store link
              </label>
              <div className="flex items-center h-10 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] focus-within:border-[#001F3F] overflow-hidden">
                <input
                  type="text"
                  value={config.handle}
                  onChange={(e) => setConfig({ ...config, handle: e.target.value })}
                  className="flex-1 h-full px-3 text-sm font-mono bg-transparent focus:outline-none min-w-0"
                />
                <span className="px-3 text-xs font-mono text-[#8C9098] bg-[#F2F0EA] h-full flex items-center border-l border-[#E7E4DA] shrink-0">
                  .zivanahub.com
                </span>
              </div>
              <p className="text-[11px] text-[#8C9098] mt-1">
                Letters, numbers, dots and dashes only.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Hero tagline / headline{' '}
                <span className="text-[#8C9098] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                maxLength={100}
                value={config.storeTagline}
                onChange={(e) => setConfig({ ...config, storeTagline: e.target.value })}
                placeholder="e.g. Design systems & playbooks for African founders"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Bio</label>
              <textarea
                rows={3}
                maxLength={160}
                value={config.storeBio}
                onChange={(e) => setConfig({ ...config, storeBio: e.target.value })}
                placeholder="Tell buyers what you create..."
                className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
              <p className="text-[11px] text-[#8C9098] mt-1">
                {config.storeBio.length}/160 characters
              </p>
            </div>
          </div>

          {/* Store Logo & Hero Banner Image */}
          <div className="zivana-card p-6 space-y-5">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Logo &amp; Hero Image</h2>
              <p className="text-xs text-[#64686F]">
                Upload your brand logo and hero banner — they adapt automatically to every store theme.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Store Logo Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#16191D]">Store Logo</label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverLogo(true);
                  }}
                  onDragLeave={() => setDragOverLogo(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverLogo(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f && f.type.startsWith('image/')) uploadBrandImage(f, 'logo');
                  }}
                  className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition ${
                    dragOverLogo
                      ? 'border-[#0D9488] bg-[#E6F8F5]'
                      : 'bg-[#FAF9F6] border-[#E7E4DA] border-dashed'
                  }`}
                >
                  {config.storeLogoUrl ? (
                    <img
                      src={resolveAssetUrl(config.storeLogoUrl) || ''}
                      alt="Store logo"
                      className="h-12 w-12 rounded-xl object-cover border border-[#E7E4DA] shrink-0"
                    />
                  ) : (
                    <div
                      className="h-12 w-12 rounded-xl text-white font-bold text-sm flex items-center justify-center shrink-0"
                      style={{ backgroundColor: activeAccent.hex }}
                    >
                      {initials || 'ZH'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#DFDCD1] hover:border-[#001F3F]/40 text-[11px] font-semibold text-[#16191D] cursor-pointer">
                      <UploadCloud className="h-3.5 w-3.5" />
                      {uploadingLogo
                        ? 'Uploading...'
                        : dragOverLogo
                          ? 'Drop logo here'
                          : 'Upload or drop logo'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadBrandImage(f, 'logo');
                        }}
                      />
                    </label>
                    {config.storeLogoUrl && (
                      <button
                        type="button"
                        onClick={() => setConfig({ ...config, storeLogoUrl: '' })}
                        className="h-7 w-7 rounded-full bg-white border border-[#DFDCD1] text-[#64686F] hover:text-[#E76F51] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Hero Banner Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#16191D]">
                  Hero Banner Image
                </label>
                {config.storeHeroImageUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverHero(true);
                    }}
                    onDragLeave={() => setDragOverHero(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverHero(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f && f.type.startsWith('image/')) uploadBrandImage(f, 'hero');
                    }}
                    className={`relative h-[74px] rounded-2xl overflow-hidden border-2 group transition ${
                      dragOverHero ? 'border-[#0D9488]' : 'border-[#E7E4DA]'
                    }`}
                  >
                    <img
                      src={resolveAssetUrl(config.storeHeroImageUrl) || ''}
                      alt="Hero banner"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, storeHeroImageUrl: '' })}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverHero(true);
                    }}
                    onDragLeave={() => setDragOverHero(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverHero(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f && f.type.startsWith('image/')) uploadBrandImage(f, 'hero');
                    }}
                    className={`flex items-center justify-center gap-2 h-[74px] rounded-2xl border-2 border-dashed text-xs font-semibold cursor-pointer transition ${
                      dragOverHero
                        ? 'border-[#0D9488] bg-[#E6F8F5] text-[#0F766E]'
                        : 'border-[#D8D4C8] bg-[#FAF9F6] hover:border-[#001F3F]/50 text-[#4B4F56]'
                    }`}
                  >
                    <ImageIcon className="h-4 w-4 text-[#001F3F]" />
                    {uploadingHero
                      ? 'Uploading banner...'
                      : dragOverHero
                        ? 'Drop Hero Image here'
                        : 'Click or drop Hero Image (16:9)'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadBrandImage(f, 'hero');
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Contact & Social Details */}
          <div className="zivana-card p-6 space-y-4">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">
                Contact &amp; Social Details
              </h2>
              <p className="text-xs text-[#64686F]">
                Displayed in your storefront header and about section so buyers can reach you.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Support Email
                </label>
                <input
                  type="email"
                  value={config.storeEmail}
                  onChange={(e) => setConfig({ ...config, storeEmail: e.target.value })}
                  placeholder="hello@yourstudio.com"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={config.storeLocation}
                  onChange={(e) => setConfig({ ...config, storeLocation: e.target.value })}
                  placeholder="Lagos, Nigeria"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Instagram
                </label>
                <input
                  type="text"
                  value={config.storeInstagram}
                  onChange={(e) => setConfig({ ...config, storeInstagram: e.target.value })}
                  placeholder="@yourhandle"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  X / Twitter
                </label>
                <input
                  type="text"
                  value={config.storeTwitter}
                  onChange={(e) => setConfig({ ...config, storeTwitter: e.target.value })}
                  placeholder="@yourhandle"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            </div>
          </div>

          {/* Store Design / Template Picker */}
          <div id="designs" className="zivana-card p-6 space-y-4 scroll-mt-20">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Store design</h2>
              <p className="text-xs text-[#64686F]">
                Choose the layout template buyers see when they visit your storefront.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_PRESETS.map((theme) => {
                const selected = (config.storeTheme || 'editorial') === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setConfig({ ...config, storeTheme: theme.id })}
                    className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                      selected
                        ? 'border-[#001F3F] ring-2 ring-[#001F3F]/15 bg-[#FAF9F6]'
                        : 'border-[#E7E4DA] bg-white hover:border-[#B5B2A8]'
                    }`}
                  >
                    {/* Mini visual wireframe */}
                    <div
                      className="h-20 rounded-xl border border-black/10 p-2.5 flex flex-col justify-between overflow-hidden mb-3"
                      style={{ backgroundColor: theme.bg }}
                    >
                      {theme.id === 'bento' ? (
                        <>
                          <div
                            className="h-6 rounded-md w-full"
                            style={{ backgroundColor: activeAccent.hex }}
                          />
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="h-7 rounded-md bg-white border border-black/10" />
                            <div className="h-7 rounded-md bg-white border border-black/10" />
                            <div className="h-7 rounded-md bg-white border border-black/10" />
                          </div>
                        </>
                      ) : theme.id === 'minimal' ? (
                        <div className="flex flex-col items-center justify-center gap-1.5 h-full">
                          <div
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: activeAccent.hex }}
                          />
                          <div className="h-2.5 w-3/4 rounded-full bg-[#ECE9E0]" />
                          <div className="h-2.5 w-3/4 rounded-full bg-[#ECE9E0]" />
                        </div>
                      ) : theme.id === 'noir' ? (
                        <>
                          <div className="flex items-center gap-1.5">
                            <div
                              className="h-3.5 w-3.5 rounded-full"
                              style={{ backgroundColor: activeAccent.hex }}
                            />
                            <div className="h-2 w-16 rounded-full bg-white/30" />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="h-8 rounded-md bg-white/10 border border-white/10" />
                            <div className="h-8 rounded-md bg-white/10 border border-white/10" />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <div className="space-y-1 flex-1">
                              <div className="h-2 w-14 rounded-full bg-[#141D38]/70" />
                              <div className="h-1.5 w-20 rounded-full bg-[#141D38]/25" />
                            </div>
                            <div
                              className="h-6 w-12 rounded-md"
                              style={{ backgroundColor: activeAccent.hex }}
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="h-5 rounded bg-white border border-black/10" />
                            <div className="h-5 rounded bg-white border border-black/10" />
                            <div className="h-5 rounded bg-white border border-black/10" />
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#16191D]">{theme.name}</p>
                      {selected && (
                        <span
                          className="h-4 w-4 rounded-full text-white flex items-center justify-center"
                          style={{ backgroundColor: activeAccent.hex }}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64686F] mt-0.5">{theme.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Appearance */}
          <div className="zivana-card p-6 space-y-4">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Appearance</h2>
              <p className="text-xs text-[#64686F]">
                One accent colour for buttons, avatars and highlights.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {ACCENT_PRESETS.map((preset) => {
                const selected = config.storeAccent === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setConfig({ ...config, storeAccent: preset.id })}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      selected
                        ? 'bg-[#F2F0EA] text-[#16191D] border-[#16191D] shadow-2xs'
                        : 'bg-white text-[#4B4F56] border-[#E7E4DA] hover:border-[#B5B2A8]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: preset.hex }}
                    />
                    {preset.label}
                    {selected && <Check className="h-3.5 w-3.5 text-[#16191D]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visibility */}
          <div className="zivana-card p-6 space-y-5">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Visibility</h2>
              <p className="text-xs text-[#64686F]">
                Control what shows up on your storefront.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#16191D]">Storefront is public</p>
                <p className="text-xs text-[#64686F]">
                  Buyers can open your shop and check out at your link.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.storePublic}
                onClick={() => setConfig({ ...config, storePublic: !config.storePublic })}
                className="relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer"
                style={{ backgroundColor: config.storePublic ? activeAccent.hex : '#D8D4C8' }}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform mt-0.5 ${
                    config.storePublic ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#16191D]">Show sales count</p>
                <p className="text-xs text-[#64686F]">
                  Display how many people have bought from you.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.showSalesCount}
                onClick={() => setConfig({ ...config, showSalesCount: !config.showSalesCount })}
                className="relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer"
                style={{ backgroundColor: config.showSalesCount ? activeAccent.hex : '#D8D4C8' }}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform mt-0.5 ${
                    config.showSalesCount ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Custom Domain */}
          <div className="zivana-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15.5px] font-semibold text-[#16191D]">Custom domain</h2>
                <p className="text-xs text-[#64686F]">
                  Serve your shop from your own address.
                </p>
              </div>
              <span
                className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-white"
                style={{ backgroundColor: activeAccent.hex }}
              >
                Pro
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Domain</label>
              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={config.customDomain}
                  onChange={(e) => setConfig({ ...config, customDomain: e.target.value })}
                  placeholder="yourstudio.co"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm font-mono focus:outline-none focus:border-[#001F3F]"
                />
                <button
                  type="button"
                  onClick={() => handleSave()}
                  className="px-4 h-10 rounded-xl bg-white border border-[#E7E4DA] hover:border-[#001F3F]/40 text-xs font-semibold text-[#16191D] transition cursor-pointer shrink-0"
                >
                  Connect domain
                </button>
              </div>
              <p className="text-[11px] text-[#8C9098] mt-1.5">
                Point a CNAME record to{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F2F0EA] text-[#16191D]">
                  shops.zivanahub.com
                </code>
                , then connect it. Your zivanahub.com link keeps working on the side.
              </p>
            </div>
          </div>

          {/* Save Row */}
          <div className="flex items-center gap-4 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: activeAccent.hex }}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <span className="text-xs text-[#64686F]">Changes go live as soon as you save.</span>
          </div>
        </form>

        {/* RIGHT COLUMN: Sticky Full Live Design Preview */}
        <aside className="xl:col-span-5 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#16191D]">Full design preview</h2>
              <p className="text-xs text-[#64686F]">
                Live preview of{' '}
                <strong className="text-[#16191D] capitalize">
                  {THEME_PRESETS.find((t) => t.id === config.storeTheme)?.name || 'Editorial'}
                </strong>{' '}
                theme
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-full bg-white border border-[#E7E4DA] p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  title="Desktop preview"
                  className={`h-7 w-7 rounded-full flex items-center justify-center transition cursor-pointer ${
                    previewDevice === 'desktop'
                      ? 'bg-[#001F3F] text-white'
                      : 'text-[#64686F] hover:text-[#16191D]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  title="Mobile preview"
                  className={`h-7 w-7 rounded-full flex items-center justify-center transition cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-[#001F3F] text-white'
                      : 'text-[#64686F] hover:text-[#16191D]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFullscreenPreview(true)}
                title="Expand full preview"
                className="h-8 px-2.5 rounded-full bg-white border border-[#E7E4DA] hover:border-[#001F3F]/40 inline-flex items-center gap-1 text-[11px] font-semibold text-[#16191D] cursor-pointer"
              >
                <Maximize2 className="h-3 w-3" />
                Expand
              </button>
            </div>
          </div>

          <div className="rounded-[26px] bg-white border border-[#E7E4DA] p-3 shadow-md">
            {/* Browser Chrome */}
            <div className="rounded-[18px] border border-[#ECE9E0] overflow-hidden bg-[#FAF9F6]">
              <div className="px-3.5 py-2 border-b border-[#ECE9E0] bg-white flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E2DFD5]" />
                  <span className="h-2 w-2 rounded-full bg-[#E2DFD5]" />
                  <span className="h-2 w-2 rounded-full bg-[#E2DFD5]" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F6F2] border border-[#ECE9E0] text-[10px] font-mono text-[#64686F]">
                  <Lock className="h-2.5 w-2.5" />
                  {config.customDomain || `${cleanHandle}.zivanahub.com`}
                </div>
                <Link
                  href={`/${cleanHandle}`}
                  className="text-[10.5px] font-semibold text-[#001F3F] hover:underline"
                >
                  Open ↗
                </Link>
              </div>

              {/* Scrollable Scaled Full Theme Viewport */}
              <div className="h-[540px] overflow-y-auto overflow-x-hidden bg-[#F2F0EA]">
                {previewDevice === 'desktop' ? (
                  <div className="w-full overflow-hidden">
                    <div
                      className="origin-top-left pointer-events-none select-none"
                      style={{
                        width: '1040px',
                        transform: 'scale(0.45)',
                        transformOrigin: 'top left',
                      }}
                    >
                      {renderFullThemePreview()}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 flex justify-center">
                    <div className="w-[340px] rounded-[28px] border-4 border-[#16191D] overflow-hidden shadow-lg bg-white pointer-events-none select-none">
                      {renderFullThemePreview()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Fullscreen Live Preview Modal */}
      {fullscreenPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8">
          <div className="w-full h-full max-w-6xl rounded-[24px] bg-white overflow-hidden shadow-2xl flex flex-col border border-white/20">
            <div className="h-14 px-5 bg-[#001F3F] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-bold">
                  Full Design Preview ·{' '}
                  {THEME_PRESETS.find((t) => t.id === config.storeTheme)?.name || 'Editorial'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-mono text-[11px]">
                  {cleanHandle}.zivanahub.com
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSave();
                    setFullscreenPreview(false);
                  }}
                  className="px-4 py-1.5 rounded-full bg-white text-[#001F3F] text-xs font-bold cursor-pointer"
                >
                  Save &amp; Apply Theme
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenPreview(false)}
                  className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto pointer-events-none select-none">
              {renderFullThemePreview()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
