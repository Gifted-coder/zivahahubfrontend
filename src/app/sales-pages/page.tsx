'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  LayoutTemplate,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PlanGate } from '@/components/PlanGate';

interface ProductItem {
  id: string;
  title: string;
  slug: string;
  format: string;
  priceNgn: number;
  description: string;
  metadata?: Record<string, any> | null;
}

interface SalesPageConfig {
  headline: string;
  subheadline: string;
  ctaLabel: string;
  guaranteeText: string;
  countdownEndsAt: string;
  benefitsText: string;
  testimonials: { name: string; role: string; quote: string }[];
  faqs: { q: string; a: string }[];
}

export default function SalesPagesBuilderPage() {
  const { notify } = useApp();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [storeHandle, setStoreHandle] = useState('kemi');
  const [selectedId, setSelectedId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [cfg, setCfg] = useState<SalesPageConfig>({
    headline: '',
    subheadline: '',
    ctaLabel: 'Get Instant Access Now',
    guaranteeText: 'Instant verified delivery via email & ZivanaHub Buyer Library.',
    countdownEndsAt: '',
    benefitsText:
      'Instant digital download right after checkout\nLifetime updates included\nDirect creator support',
    testimonials: [
      {
        name: 'Adaeze Nwosu',
        role: 'Product Designer',
        quote: 'Saved me weeks of work and paid for itself on day one.',
      },
    ],
    faqs: [
      {
        q: 'How do I receive my product after paying?',
        a: 'You receive an instant access link on screen, by email, and inside your Buyer Library.',
      },
    ],
  });

  const hydrateFromProduct = (p: ProductItem) => {
    const sp = ((p.metadata || {}).salesPage || {}) as Record<string, any>;
    setCfg({
      headline: sp.headline || p.title,
      subheadline: sp.subheadline || p.description || '',
      ctaLabel: sp.ctaLabel || 'Get Instant Access Now',
      guaranteeText:
        sp.guaranteeText || 'Instant verified delivery via email & ZivanaHub Buyer Library.',
      countdownEndsAt: sp.countdownEndsAt || '',
      benefitsText: Array.isArray(sp.benefits)
        ? sp.benefits.join('\n')
        : 'Instant digital access immediately after payment\nLifetime updates & companion resources\nVerified secure checkout via Paystack & Stripe',
      testimonials:
        Array.isArray(sp.testimonials) && sp.testimonials.length > 0
          ? sp.testimonials
          : [
              {
                name: 'Adaeze Nwosu',
                role: 'Verified Buyer',
                quote: 'Super practical, clear, and delivered instantly after checkout.',
              },
            ],
      faqs:
        Array.isArray(sp.faqs) && sp.faqs.length > 0
          ? sp.faqs
          : [
              {
                q: 'How do I get access after paying?',
                a: 'Your download or course link appears immediately after payment and is emailed to you.',
              },
            ],
    });
  };

  const load = useCallback(async () => {
    try {
      const [prodRes, sfRes] = await Promise.all([
        apiFetch<{ items: ProductItem[] }>('/products'),
        apiFetch<{ handle: string }>('/workspace/storefront'),
      ]);
      setProducts(prodRes.items || []);
      if (sfRes?.handle) setStoreHandle(sfRes.handle);
      if (prodRes.items?.[0]) {
        setSelectedId((prev) => {
          const target = prodRes.items.find((x) => x.id === prev) || prodRes.items[0];
          hydrateFromProduct(target);
          return target.id;
        });
      }
    } catch {
      setProducts([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeProduct = products.find((p) => p.id === selectedId) || null;
  const liveUrl = activeProduct
    ? `${
        typeof window !== 'undefined' &&
        !window.location.hostname.includes('localhost') &&
        !window.location.hostname.includes('127.0.0.1')
          ? window.location.origin
          : 'https://zivanahub.com'
      }/p/${storeHandle}/${activeProduct.slug}`
    : '';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    setSaving(true);
    try {
      const salesPage = {
        headline: cfg.headline.trim(),
        subheadline: cfg.subheadline.trim(),
        ctaLabel: cfg.ctaLabel.trim() || 'Get Instant Access Now',
        guaranteeText: cfg.guaranteeText.trim(),
        countdownEndsAt: cfg.countdownEndsAt || null,
        benefits: cfg.benefitsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        testimonials: cfg.testimonials.filter((t) => t.quote.trim()),
        faqs: cfg.faqs.filter((f) => f.q.trim() && f.a.trim()),
      };
      await apiFetch(`/products/${activeProduct.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          metadata: {
            ...(activeProduct.metadata || {}),
            salesPage,
          },
        }),
      });
      notify(`Saved standalone sales page for "${activeProduct.title}"!`);
      load();
    } catch {
      notify('Could not save sales page');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PlanGate
      feature="sales_pages"
      requiredPlan="pro"
      title="Standalone Sales Landing Page Builder"
      description="Build high-converting standalone funnel pages with urgency countdown timers, testimonials, and FAQs for every product."
    >
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Sales Landing Page <span className="ed-dash-accent">Builder.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Build high-converting standalone funnel pages with countdown timers, testimonials &amp;
            FAQs for any product
          </p>
        </div>

        {activeProduct && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(liveUrl);
                setCopied(true);
                notify('Sales page URL copied!');
                setTimeout(() => setCopied(false), 1800);
              }}
              className="px-4 py-2 rounded-full bg-white border border-[#DFDCD1] text-xs font-bold text-[#001F3F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <a
              href={`/p/${storeHandle}/${activeProduct.slug}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              Open Live Page <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Product Selector */}
      <div className="zivana-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[260px]">
          <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center shrink-0">
            <LayoutTemplate className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64686F] mb-1">
              Select Product to Customize
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                const next = products.find((p) => p.id === e.target.value);
                setSelectedId(e.target.value);
                if (next) hydrateFromProduct(next);
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#F7F6F2] border border-[#E5E2D9] text-sm font-semibold text-[#001F3F]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatMoney(p.priceNgn, 'NGN')})
                </option>
              ))}
            </select>
          </div>
        </div>
        {activeProduct && (
          <div className="text-xs font-mono text-[#64686F] bg-[#F7F6F2] px-3.5 py-2 rounded-xl border border-[#E5E2D9]">
            /p/{storeHandle}/{activeProduct.slug}
          </div>
        )}
      </div>

      {activeProduct && (
        <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Hero, Urgency & Benefits */}
          <div className="xl:col-span-7 zivana-card p-6 space-y-5">
            <h2 className="text-sm font-bold text-[#001F3F]">Hero &amp; Urgency</h2>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">
                Sales Headline
              </label>
              <input
                type="text"
                required
                value={cfg.headline}
                onChange={(e) => setCfg({ ...cfg, headline: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">
                Subheadline / Pitch
              </label>
              <textarea
                rows={3}
                value={cfg.subheadline}
                onChange={(e) => setCfg({ ...cfg, subheadline: e.target.value })}
                className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={cfg.ctaLabel}
                  onChange={(e) => setCfg({ ...cfg, ctaLabel: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1 inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#D97736]" /> Launch Countdown Ends (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={cfg.countdownEndsAt}
                  onChange={(e) => setCfg({ ...cfg, countdownEndsAt: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">
                What Buyers Get (one benefit per line)
              </label>
              <textarea
                rows={4}
                value={cfg.benefitsText}
                onChange={(e) => setCfg({ ...cfg, benefitsText: e.target.value })}
                className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">
                Guarantee / Trust Statement
              </label>
              <input
                type="text"
                value={cfg.guaranteeText}
                onChange={(e) => setCfg({ ...cfg, guaranteeText: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
              />
            </div>
          </div>

          {/* Right: Testimonials & FAQs */}
          <div className="xl:col-span-5 space-y-6">
            <div className="zivana-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#001F3F]">Testimonials</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCfg({
                      ...cfg,
                      testimonials: [...cfg.testimonials, { name: '', role: 'Verified Buyer', quote: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#001F3F] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {cfg.testimonials.map((t, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] space-y-2">
                  <div className="flex gap-2">
                    <input
                      placeholder="Buyer name"
                      value={t.name}
                      onChange={(e) => {
                        const next = [...cfg.testimonials];
                        next[i] = { ...next[i], name: e.target.value };
                        setCfg({ ...cfg, testimonials: next });
                      }}
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-[#E5E2D9] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCfg({
                          ...cfg,
                          testimonials: cfg.testimonials.filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-[#8C9098] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Testimonial quote..."
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...cfg.testimonials];
                      next[i] = { ...next[i], quote: e.target.value };
                      setCfg({ ...cfg, testimonials: next });
                    }}
                    className="w-full p-2.5 rounded-lg bg-white border border-[#E5E2D9] text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="zivana-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#001F3F]">FAQs</h2>
                <button
                  type="button"
                  onClick={() => setCfg({ ...cfg, faqs: [...cfg.faqs, { q: '', a: '' }] })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#001F3F] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {cfg.faqs.map((f, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] space-y-2">
                  <div className="flex gap-2">
                    <input
                      placeholder="Question"
                      value={f.q}
                      onChange={(e) => {
                        const next = [...cfg.faqs];
                        next[i] = { ...next[i], q: e.target.value };
                        setCfg({ ...cfg, faqs: next });
                      }}
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-[#E5E2D9] text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCfg({ ...cfg, faqs: cfg.faqs.filter((_, idx) => idx !== i) })
                      }
                      className="text-[#8C9098] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Answer..."
                    value={f.a}
                    onChange={(e) => {
                      const next = [...cfg.faqs];
                      next[i] = { ...next[i], a: e.target.value };
                      setCfg({ ...cfg, faqs: next });
                    }}
                    className="w-full p-2.5 rounded-lg bg-white border border-[#E5E2D9] text-xs"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving Sales Page...' : 'Save & Publish Sales Page'}
            </button>
          </div>
        </form>
      )}
    </div>
    </PlanGate>
  );
}
