'use client';

import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Globe2,
  Mail,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { CURRENCIES, CurrencyCode, formatMoney, resolveAssetUrl } from '@/lib/api';

export interface ThemeProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  category: string;
  group: string;
  priceNgn: number;
  price: number;
  salesCount: number;
  featured: boolean;
  deliveryType: string;
  description: string;
  coverUrl?: string | null;
}

export interface ThemeCreator {
  fullName: string;
  role: string;
  studioName: string;
  storeSlug: string;
  storeBio?: string;
  storeTagline?: string | null;
  storeLogoUrl?: string | null;
  storeHeroImageUrl?: string | null;
  storeEmail?: string | null;
  storeLocation?: string | null;
  storeInstagram?: string | null;
  storeTwitter?: string | null;
  storeAccent?: string;
  storeTheme?: string;
  showSalesCount?: boolean;
  handle: string;
  totalSales: number;
  productsCount: number;
}

export interface StorefrontThemeProps {
  creator: ThemeCreator;
  products: ThemeProduct[];
  visibleProducts: ThemeProduct[];
  featuredProduct: ThemeProduct | null;
  formats: string[];
  selectedFormat: string;
  setSelectedFormat: (f: string) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  accentColor: string;
  initials: string;
  totalCartItems: number;
  onOpenCart: () => void;
  onOpenDetail: (p: ThemeProduct) => void;
  onAddToCart: (p: ThemeProduct) => void;
  onBuyNow: (p: ThemeProduct) => void;
}

function getCoverSrc(coverUrl?: string | null): string | null {
  return resolveAssetUrl(coverUrl);
}

/* ============================================================================
 * THEME 2: BOLD BANNER & BENTO GRID (`bento`)
 * Full-bleed solid accent hero banner + 2-col featured spotlight + crisp bento
 * ========================================================================== */
export function BentoStorefrontView({
  creator,
  visibleProducts,
  featuredProduct,
  formats,
  selectedFormat,
  setSelectedFormat,
  currency,
  setCurrency,
  accentColor,
  initials,
  totalCartItems,
  onOpenCart,
  onOpenDetail,
  onAddToCart,
  onBuyNow,
}: StorefrontThemeProps) {
  const restProducts = featuredProduct
    ? visibleProducts.filter((p) => p.id !== featuredProduct.id)
    : visibleProducts;
  const logoSrc = getCoverSrc(creator.storeLogoUrl);
  const heroSrc = getCoverSrc(creator.storeHeroImageUrl);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111827]">
      {/* Full-Bleed Accent Hero Banner */}
      <div
        className="text-white relative overflow-hidden bg-cover bg-center"
        style={
          heroSrc
            ? {
                backgroundImage: `linear-gradient(120deg, ${accentColor}E8 0%, ${accentColor}C2 55%, rgba(17,24,39,0.78) 100%), url(${heroSrc})`,
              }
            : {
                background: `radial-gradient(circle at 85% 18%, rgba(255,255,255,0.18), transparent 45%), ${accentColor}`,
              }
        }
      >
        <header className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between border-b border-white/15">
          <div className="flex items-center gap-2.5">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={creator.studioName}
                className="h-8 w-8 rounded-xl object-cover border border-white/25"
              />
            ) : (
              <span className="h-8 w-8 rounded-xl bg-white/15 border border-white/20 font-extrabold text-xs flex items-center justify-center">
                {initials}
              </span>
            )}
            <span className="font-bold text-sm tracking-tight">{creator.studioName}</span>
            <BadgeCheck className="h-4 w-4 text-white/90" />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-bold">
              <span>{CURRENCIES[currency].flag}</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent focus:outline-none cursor-pointer text-white"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c} className="text-[#111827]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#111827] text-xs font-extrabold shadow-sm cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Cart {totalCartItems > 0 ? `(${totalCartItems})` : ''}
            </button>
          </div>
        </header>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Official Creator Storefront
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.06]">
              {creator.storeTagline || creator.studioName}
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
              {creator.storeBio || `Digital products, courses & tools crafted by ${creator.fullName}.`}
            </p>
            {(creator.storeLocation || creator.storeEmail) && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-white/75 pt-1">
                {creator.storeLocation && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {creator.storeLocation}
                  </span>
                )}
                {creator.storeEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {creator.storeEmail}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/12 backdrop-blur-sm border border-white/15 p-4">
              <p className="text-[11px] text-white/70">Catalog</p>
              <p className="text-2xl font-black font-mono mt-0.5">{creator.productsCount}</p>
              <p className="text-[10.5px] text-white/70">Digital releases</p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-sm border border-white/15 p-4">
              <p className="text-[11px] text-white/70">
                {creator.showSalesCount !== false ? 'Verified Buyers' : 'Delivery'}
              </p>
              <p className="text-2xl font-black font-mono mt-0.5">
                {creator.showSalesCount !== false ? `${creator.totalSales}+` : '100%'}
              </p>
              <p className="text-[10.5px] text-white/70">Instant unlock</p>
            </div>
          </div>
        </section>
      </div>

      {/* Bento Catalog Body */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        {/* Format Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {formats.map((f) => {
              const active = selectedFormat === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFormat(f)}
                  className="px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border"
                  style={
                    active
                      ? { backgroundColor: accentColor, color: '#FFFFFF', borderColor: accentColor }
                      : { backgroundColor: '#FFFFFF', color: '#4B5563', borderColor: '#E5E7EB' }
                  }
                >
                  {f}
                </button>
              );
            })}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280]">
            <ShieldCheck className="h-4 w-4" style={{ color: accentColor }} />
            Encrypted instant delivery
          </span>
        </div>

        {/* Featured 2-Column Horizontal Spotlight */}
        {featuredProduct && selectedFormat === 'All' && (
          <div className="rounded-[28px] bg-white border border-[#E5E7EB] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div
              className="lg:col-span-5 min-h-[240px] p-6 flex flex-col justify-between text-white bg-cover bg-center"
              style={
                getCoverSrc(featuredProduct.coverUrl)
                  ? {
                      backgroundImage: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.65)), url(${getCoverSrc(featuredProduct.coverUrl)})`,
                    }
                  : {
                      background: `linear-gradient(135deg, ${accentColor}, #111827)`,
                    }
              }
            >
              <span className="self-start inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-[11px] font-bold">
                <Star className="h-3 w-3 fill-current" /> Featured Release
              </span>
              <span className="text-xs font-mono text-white/80">
                {featuredProduct.format} · {featuredProduct.deliveryType}
              </span>
            </div>
            <div className="lg:col-span-7 p-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  {featuredProduct.category}
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-black text-[#111827] tracking-tight">
                  {featuredProduct.title}
                </h2>
                <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                  {featuredProduct.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F3F4F6]">
                <span className="text-3xl font-black font-mono" style={{ color: accentColor }}>
                  {formatMoney(featuredProduct.price, currency)}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(featuredProduct)}
                    className="px-4 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-bold text-[#111827] cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyNow(featuredProduct)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm cursor-pointer"
                    style={{ backgroundColor: accentColor }}
                  >
                    Buy Now <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bento Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(selectedFormat === 'All' ? restProducts : visibleProducts).map((p) => {
            const cover = getCoverSrc(p.coverUrl);
            return (
              <div
                key={p.id}
                className="rounded-[24px] bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div
                    onClick={() => onOpenDetail(p)}
                    className="h-44 p-4 flex flex-col justify-between text-white cursor-pointer bg-cover bg-center"
                    style={
                      cover
                        ? {
                            backgroundImage: `linear-gradient(rgba(0,0,0,0.18), rgba(0,0,0,0.6)), url(${cover})`,
                          }
                        : { background: `linear-gradient(135deg, ${accentColor}E6, #1F2937)` }
                    }
                  >
                    <span className="self-start px-2.5 py-0.5 rounded-lg bg-white/20 backdrop-blur-xs text-[10.5px] font-bold">
                      {p.format}
                    </span>
                    <span className="text-[11px] font-mono text-white/85">{p.deliveryType}</span>
                  </div>
                  <div className="p-5 space-y-1.5">
                    <h3
                      onClick={() => onOpenDetail(p)}
                      className="text-base font-extrabold text-[#111827] leading-snug cursor-pointer hover:underline"
                    >
                      {p.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[#F3F4F6] flex items-center justify-between gap-2">
                  <span className="text-lg font-black font-mono" style={{ color: accentColor }}>
                    {formatMoney(p.price, currency)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="px-3 py-2 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[11px] font-bold text-[#111827] cursor-pointer"
                    >
                      + Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuyNow(p)}
                      className="px-4 py-2 rounded-xl text-white text-[11px] font-bold cursor-pointer"
                      style={{ backgroundColor: accentColor }}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

/* ============================================================================
 * THEME 3: MINIMAL LINK-IN-BIO (`minimal`)
 * Centered Stan Store / Gumroad-style single-column creator feed
 * ========================================================================== */
export function MinimalBioStorefrontView({
  creator,
  visibleProducts,
  formats,
  selectedFormat,
  setSelectedFormat,
  currency,
  setCurrency,
  accentColor,
  initials,
  totalCartItems,
  onOpenCart,
  onOpenDetail,
  onBuyNow,
}: StorefrontThemeProps) {
  const logoSrc = getCoverSrc(creator.storeLogoUrl);
  const heroSrc = getCoverSrc(creator.storeHeroImageUrl);

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      {/* Floating Top-Right Utility Pills */}
      <div className="max-w-2xl mx-auto px-5 pt-6 flex items-center justify-between">
        <span className="text-xs font-mono text-[#9CA3AF]">zivanahub.com/{creator.handle}</span>
        <div className="flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-1.5 rounded-full bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-bold cursor-pointer focus:outline-none"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>
                {CURRENCIES[c].flag} {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111827] text-white text-xs font-bold cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {totalCartItems}
          </button>
        </div>
      </div>

      {/* Optional Hero Banner Strip */}
      {heroSrc && (
        <div className="max-w-2xl mx-auto px-5 pt-5">
          <div
            className="h-40 rounded-3xl bg-cover bg-center border border-[#E5E7EB] shadow-xs"
            style={{ backgroundImage: `url(${heroSrc})` }}
          />
        </div>
      )}

      {/* Centered Creator Bio Profile */}
      <section
        className={`max-w-2xl mx-auto px-5 ${heroSrc ? '-mt-10' : 'pt-10'} pb-8 text-center flex flex-col items-center`}
      >
        {logoSrc ? (
          <img
            src={logoSrc}
            alt={creator.studioName}
            className="h-20 w-20 rounded-full object-cover border-4 border-white shadow-lg"
          />
        ) : (
          <div
            className="h-20 w-20 rounded-full text-white text-2xl font-black flex items-center justify-center shadow-lg border-4 border-white"
            style={{ backgroundColor: accentColor }}
          >
            {initials}
          </div>
        )}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          <h1 className="text-2xl font-black tracking-tight">{creator.studioName}</h1>
          <BadgeCheck className="h-5 w-5" style={{ color: accentColor }} />
        </div>
        {creator.storeTagline && (
          <p className="mt-1 text-xs font-bold uppercase tracking-wider" style={{ color: accentColor }}>
            {creator.storeTagline}
          </p>
        )}
        <p className="mt-2 text-sm text-[#4B5563] max-w-md leading-relaxed">
          {creator.storeBio || `Digital products & resources by ${creator.fullName}.`}
        </p>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[#6B7280]">
          <span>{creator.productsCount} products</span>
          {creator.showSalesCount !== false && (
            <>
              <span>·</span>
              <span>{creator.totalSales}+ happy buyers</span>
            </>
          )}
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Globe2 className="h-3.5 w-3.5" /> Instant delivery
          </span>
        </div>

        {/* Compact Format Filter Chips */}
        <div className="mt-7 flex flex-wrap justify-center gap-1.5">
          {formats.map((f) => {
            const active = selectedFormat === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFormat(f)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer border"
                style={
                  active
                    ? { backgroundColor: accentColor, color: '#FFFFFF', borderColor: accentColor }
                    : { backgroundColor: '#F9FAFB', color: '#4B5563', borderColor: '#E5E7EB' }
                }
              >
                {f}
              </button>
            );
          })}
        </div>
      </section>

      {/* Stacked Link-in-Bio Product Rows */}
      <main className="max-w-2xl mx-auto px-5 pb-20 space-y-3.5">
        {visibleProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E5E7EB] p-10 text-center text-xs text-[#6B7280]">
            No releases published yet.
          </div>
        ) : (
          visibleProducts.map((p) => {
            const cover = getCoverSrc(p.coverUrl);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-[#FAFAFA] hover:bg-[#F4F4F5] border border-[#E5E7EB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition group"
              >
                <div
                  onClick={() => onOpenDetail(p)}
                  className="flex items-center gap-4 min-w-0 cursor-pointer flex-1"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={p.title}
                      className="h-16 w-16 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
                    />
                  ) : (
                    <div
                      className="h-16 w-16 rounded-xl text-white font-black text-sm flex items-center justify-center shrink-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      {p.title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#6B7280]">
                        {p.format}
                      </span>
                      {p.featured && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[9.5px] font-bold text-white"
                          style={{ backgroundColor: accentColor }}
                        >
                          Popular
                        </span>
                      )}
                    </div>
                    <h2 className="text-[15px] font-bold text-[#111827] truncate mt-0.5">
                      {p.title}
                    </h2>
                    <p className="text-xs text-[#6B7280] line-clamp-1 mt-0.5">{p.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E7EB]">
                  <span className="text-base font-black font-mono text-[#111827]">
                    {formatMoney(p.price, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onBuyNow(p)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-white text-xs font-bold shadow-xs cursor-pointer"
                    style={{ backgroundColor: accentColor }}
                  >
                    Get it <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}

        <p className="pt-8 text-center text-[11px] text-[#9CA3AF]">
          Powered by <strong className="text-[#111827]">ZivanaHub</strong> · Instant digital delivery
        </p>
      </main>
    </div>
  );
}

/* ============================================================================
 * THEME 4: DARK STUDIO NOIR (`noir`)
 * Full dark obsidian (#070B14) luxury storefront with glowing glass cards
 * ========================================================================== */
export function NoirStorefrontView({
  creator,
  visibleProducts,
  formats,
  selectedFormat,
  setSelectedFormat,
  currency,
  setCurrency,
  accentColor,
  initials,
  totalCartItems,
  onOpenCart,
  onOpenDetail,
  onAddToCart,
  onBuyNow,
}: StorefrontThemeProps) {
  const logoSrc = getCoverSrc(creator.storeLogoUrl);
  const heroSrc = getCoverSrc(creator.storeHeroImageUrl);

  return (
    <div
      className="min-h-screen bg-[#070B14] text-white relative overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at 50% -10%, ${accentColor}55, transparent 48%)`,
      }}
    >
      {/* Glassmorphic Dark Header */}
      <header className="sticky top-0 z-30 bg-[#070B14]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={creator.studioName}
                className="h-8 w-8 rounded-xl object-cover border border-white/20"
              />
            ) : (
              <span
                className="h-8 w-8 rounded-xl text-white font-black text-xs flex items-center justify-center shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {initials}
              </span>
            )}
            <span className="font-bold text-sm tracking-tight">{creator.studioName}</span>
            <BadgeCheck className="h-4 w-4 text-[#7AE5D8]" />
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-bold text-white cursor-pointer focus:outline-none"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c} className="text-[#070B14]">
                  {CURRENCIES[c].flag} {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#070B14] text-xs font-extrabold cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Cart {totalCartItems > 0 ? `(${totalCartItems})` : ''}
            </button>
          </div>
        </div>
      </header>

      {/* Centered Noir Spotlight Hero */}
      <section
        className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-12 text-center"
      >
        {heroSrc && (
          <div
            className="mb-8 h-56 sm:h-64 rounded-[28px] bg-cover bg-center border border-white/15 shadow-2xl overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(to top, rgba(7,11,20,0.85), rgba(7,11,20,0.2)), url(${heroSrc})`,
            }}
          />
        )}
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/8 border border-white/12 text-[11px] font-semibold text-[#7AE5D8]">
          <Sparkles className="h-3.5 w-3.5" />
          {creator.fullName} · Verified Studio
        </span>
        <h1 className="mt-5 text-4xl sm:text-6xl font-black tracking-tight leading-[1.05]">
          {creator.storeTagline || creator.studioName}
        </h1>
        <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          {creator.storeBio || 'Premium digital releases, courses, and private communities.'}
        </p>

        {/* Format Filter Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {formats.map((f) => {
            const active = selectedFormat === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFormat(f)}
                className="px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border"
                style={
                  active
                    ? { backgroundColor: accentColor, color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.25)' }
                    : { backgroundColor: 'rgba(255,255,255,0.05)', color: '#CBD5E1', borderColor: 'rgba(255,255,255,0.1)' }
                }
              >
                {f}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dark Glass Product Cards */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((p) => {
            const cover = getCoverSrc(p.coverUrl);
            return (
              <div
                key={p.id}
                className="rounded-[24px] bg-[#0F172A]/90 border border-white/10 hover:border-white/25 overflow-hidden flex flex-col justify-between transition shadow-xl"
              >
                <div>
                  <div
                    onClick={() => onOpenDetail(p)}
                    className="h-44 p-5 flex flex-col justify-between cursor-pointer bg-cover bg-center"
                    style={
                      cover
                        ? {
                            backgroundImage: `linear-gradient(rgba(7,11,20,0.25), rgba(7,11,20,0.82)), url(${cover})`,
                          }
                        : {
                            background: `linear-gradient(135deg, ${accentColor}AA, #0B1222)`,
                          }
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/40 border border-white/15 text-[10.5px] font-semibold">
                        {p.format}
                      </span>
                      {p.featured && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F4A261] text-[#070B14] text-[10px] font-extrabold">
                          Featured
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-[#7AE5D8]">{p.deliveryType}</span>
                  </div>

                  <div className="p-5 space-y-2">
                    <h3
                      onClick={() => onOpenDetail(p)}
                      className="text-base font-bold text-white leading-snug cursor-pointer hover:text-[#7AE5D8] transition"
                    >
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-lg font-extrabold font-mono text-white">
                    {formatMoney(p.price, currency)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="px-3 py-2 rounded-full bg-white/8 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                    >
                      + Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuyNow(p)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-white text-xs font-bold shadow-md cursor-pointer"
                      style={{ backgroundColor: accentColor }}
                    >
                      Buy <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
