'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Search,
  Sparkles,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, formatMoney, resolveAssetUrl } from '@/lib/api';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

interface MarketplaceItem {
  id: string;
  title: string;
  slug: string;
  format: string;
  category: string;
  priceNgn: number;
  listingCurrency?: CurrencyCode;
  displayCurrency?: CurrencyCode;
  price: number;
  salesCount: number;
  featured: boolean;
  deliveryType: string;
  description: string;
  coverUrl?: string | null;
  creatorName: string;
  studioName: string;
  storeHandle: string;
}

const FORMATS = ['All', 'UI Kits', 'Ebooks', 'Courses', 'Templates', 'Communities'];

function MarketplaceCover({ item }: { item: MarketplaceItem }) {
  if (item.coverUrl) {
    return (
      <div
        className="h-44 w-full rounded-[16px] bg-cover bg-center relative overflow-hidden"
        style={{ backgroundImage: `url(${resolveAssetUrl(item.coverUrl)})` }}
      />
    );
  }

  const fmt = (item.format || '').toLowerCase();

  return (
    <div className="h-44 w-full rounded-[16px] bg-gradient-to-br from-[#D8E2DC] via-[#CDD9D2] to-[#BFCFC6] flex items-center justify-center relative overflow-hidden">
      {fmt.includes('course') || fmt.includes('video') ? (
        <div className="flex flex-col items-center">
          <div className="w-36 h-22 rounded-t-xl bg-[#141D38] p-2 shadow-lg border border-slate-600">
            <div className="w-full h-full rounded bg-[#FAF8F3] p-1.5 flex flex-col justify-between">
              <div className="h-1.5 w-14 rounded bg-[#0D9488]" />
              <div className="grid grid-cols-3 gap-1">
                <div className="h-7 rounded bg-[#001F3F]/15" />
                <div className="h-7 rounded bg-[#F5B82E]/50" />
                <div className="h-7 rounded bg-[#0D9488]/25" />
              </div>
            </div>
          </div>
          <div className="w-42 h-2 rounded-b-md bg-[#94A3B8] shadow" />
        </div>
      ) : fmt.includes('ui') || fmt.includes('template') || fmt.includes('kit') ? (
        <div className="relative w-36 h-22 flex items-center justify-center">
          <span className="absolute w-12 h-18 rounded-lg bg-[#0E4D45] -rotate-24 -translate-x-5 shadow-md" />
          <span className="absolute w-12 h-18 rounded-lg bg-[#D97736] -rotate-10 -translate-x-1.5 shadow-md" />
          <span className="absolute w-12 h-18 rounded-lg bg-[#14B8A6] rotate-6 translate-x-2 shadow-md" />
          <span className="absolute w-12 h-18 rounded-lg bg-[#FAF8F3] rotate-18 translate-x-5 shadow-lg border border-[#E6DEC8]" />
        </div>
      ) : fmt.includes('communit') || fmt.includes('group') ? (
        <div className="w-48 space-y-1.5">
          <div className="rounded-xl bg-white/95 p-2 shadow-sm border border-[#E6DEC8] flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-[#001F3F] text-white text-[9px] font-extrabold flex items-center justify-center">
              Z
            </span>
            <div className="flex-1 space-y-1">
              <div className="h-1.5 w-20 rounded bg-[#141D38]/80" />
              <div className="h-1.5 w-28 rounded bg-[#94A3B8]/50" />
            </div>
          </div>
          <div className="rounded-xl bg-[#001F3F] text-white px-3 py-2 shadow-md flex items-center justify-between text-[10px] font-bold">
            <span className="text-[#5EEAD4]">Auto-Invite Bot</span>
            <span className="font-mono">24/7</span>
          </div>
        </div>
      ) : (
        <div className="w-22 h-28 rounded-r-lg rounded-l-xs bg-[#0E4D45] shadow-[8px_12px_20px_rgba(0,0,0,0.22)] border-l-4 border-[#08332D] flex items-center justify-center">
          <span className="h-5 w-5 rounded-full bg-[#F5C542]/90" />
        </div>
      )}
    </div>
  );
}

export default function MarketplacePage() {
  const [currency, setCurrency] = useState<'AUTO' | CurrencyCode>('AUTO');
  const [format, setFormat] = useState('All');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ currency });
      if (format !== 'All') qs.set('format', format);
      if (query.trim()) qs.set('q', query.trim());
      const res = await apiFetch<{ items: MarketplaceItem[] }>(
        `/storefront/marketplace/all?${qs.toString()}`
      );
      setItems(res.items);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [currency, format, query]);

  useEffect(() => {
    loadMarketplace();
  }, [loadMarketplace]);

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar
        active="marketplace"
        rightSlot={
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E2D9C6] text-xs font-bold text-[#141D38]">
            <span>{currency === 'AUTO' ? '🌍' : CURRENCIES[currency].flag}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as 'AUTO' | CurrencyCode)}
              aria-label="Marketplace currency"
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="AUTO">Original</option>
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* ── Editorial Craft Marketplace Hero (Warm Sand Band) ───────────── */}
      <section className="ed-sec sand" style={{ paddingTop: 52, paddingBottom: 52 }}>
        <div className="ed-wrap text-center max-w-3xl mx-auto">
          <div className="ed-badge-pill mx-auto">
            <span className="ed-badge-tag">Discover Marketplace</span>
            <span>Verified creators &middot; Instant automated delivery</span>
          </div>

          <h1
            className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.06] mb-4"
            style={{ fontSize: 'clamp(34px, 4.4vw, 52px)' }}
          >
            Discover digital products, courses &amp;{' '}
            <span className="ed-hero-accent">communities.</span>
          </h1>

          <p className="text-[15px] text-[#525D73] max-w-xl mx-auto leading-relaxed">
            Browse verified ebooks, UI kits, hosted video courses, Notion templates, and paid
            Telegram/WhatsApp groups from top African &amp; global creators.
          </p>

          {/* Craft Search Bar */}
          <div className="mt-7 max-w-xl mx-auto relative">
            <Search className="h-4 w-4 text-[#6E768A] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search UI kits, courses, ebooks, Notion templates..."
              className="w-full h-12 pl-11 pr-4 rounded-full bg-white border border-[#E2D9C6] text-[#141D38] text-sm placeholder:text-[#8C9098] shadow-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>
        </div>
      </section>

      {/* ── Filter Pills + Tactile 3-Column Editorial Product Grid ──────── */}
      <main className="ed-sec flex-1" style={{ paddingTop: 44 }}>
        <div className="ed-wrap space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border ${
                    format === f
                      ? 'bg-[#001F3F] text-white border-[#001F3F] shadow-xs'
                      : 'bg-white text-[#475569] border-[#E6DEC8] hover:border-[#0D9488]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-[#6E768A]">
              <strong className="text-[#141D38]">{items.length}</strong> verified products available
            </p>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm font-medium text-[#64748B]">
              Loading marketplace...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center space-y-3">
              <p className="ed-serif text-xl font-extrabold text-[#141D38]">
                No matching products found
              </p>
              <p className="text-xs text-[#64748B]">
                Try clearing your search or choosing another product format.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/${item.storeHandle}`}
                  className="group rounded-[24px] bg-white border border-[#E6DEC8] p-3.5 shadow-2xs hover:shadow-md hover:border-[#0D9488]/50 hover:-translate-y-0.5 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative">
                      <MarketplaceCover item={item} />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#141D38] text-[10.5px] font-bold shadow-2xs">
                        {item.format}
                      </span>
                      {item.featured && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-[10.5px] font-extrabold shadow-2xs">
                          <Sparkles className="h-3 w-3" /> Popular
                        </span>
                      )}
                    </div>

                    <div className="px-2 pt-4 pb-2 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-[16px] font-extrabold text-[#141D38] leading-snug group-hover:text-[#0D9488] transition">
                          {item.title}
                        </h2>
                        <span className="text-[16px] font-extrabold font-mono text-[#001F3F] shrink-0">
                          {item.price <= 0
                            ? 'Free'
                            : formatMoney(
                                item.price,
                                item.displayCurrency || (currency === 'AUTO' ? 'NGN' : currency),
                              )}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                      <p className="pt-1 text-[11.5px] font-medium text-[#525D73] inline-flex items-center gap-1">
                        by <strong className="text-[#141D38]">{item.creatorName}</strong>
                        <BadgeCheck className="h-3.5 w-3.5 text-[#0D9488]" />
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 px-2 pt-3 pb-1 border-t border-[#F0EDE5] flex items-center justify-between text-xs">
                    <span className="text-[#6E768A] font-semibold">
                      {item.deliveryType} &middot; {item.salesCount} sold
                    </span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#0D9488]">
                      View &amp; buy <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
