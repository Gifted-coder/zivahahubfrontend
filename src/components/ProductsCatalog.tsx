'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  BellRing,
  Check,
  Code2,
  Copy,
  Link2,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch, formatMoney, resolveAssetUrl } from '@/lib/api';
import { useApp } from './AppContext';

export interface ProductItem {
  id: string;
  title: string;
  slug: string;
  format: string;
  category: string;
  group: string;
  priceNgn: number;
  salesCount: number;
  revenueNgn: number;
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  deliveryType: string;
  createdAt: string;
  description: string;
  metadata?: {
    coverUrl?: string;
    fileName?: string;
    preOrder?: boolean;
  } | null;
  waitlistCount?: number;
  availableKeysCount?: number;
}

export function ProductsCatalog({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const { notify } = useApp();
  const [items, setItems] = useState<ProductItem[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [loading, setLoading] = useState(true);
  const [handle, setHandle] = useState('');
  const [embedProduct, setEmbedProduct] = useState<ProductItem | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState<'btn' | 'iframe' | null>(null);

  const launchWaitlist = async (item: ProductItem) => {
    try {
      const res = await apiFetch<{ notifiedCount: number }>(
        `/products/${item.id}/launch-waitlist`,
        { method: 'POST' },
      );
      notify(`"${item.title}" is now live! Emailed ${res.notifiedCount} waitlist subscriber(s).`);
      load();
    } catch {
      notify('Could not launch waitlist');
    }
  };

  useEffect(() => {
    apiFetch<{ storeSlug?: string }>('/auth/me')
      .then((res) => setHandle((res.storeSlug || '').split('/').pop() || ''))
      .catch(() => setHandle(''));
  }, []);

  const copyProductLink = async (item: ProductItem) => {
    if (!handle) {
      notify('Store handle not loaded yet');
      return;
    }
    const base =
      typeof window !== 'undefined' &&
      !window.location.hostname.includes('localhost') &&
      !window.location.hostname.includes('127.0.0.1')
        ? window.location.origin
        : 'https://zivanahub.com';
    await navigator.clipboard.writeText(`${base}/${handle}/${item.slug}`);
    notify(`Share link copied for "${item.title}"`);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (featuredOnly) qs.set('featured', 'true');
      if (query.trim()) qs.set('q', query.trim());
      const res = await apiFetch<{ items: ProductItem[] }>(`/products?${qs.toString()}`);
      setItems(res.items);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [featuredOnly, query]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFeatured = async (item: ProductItem) => {
    try {
      await apiFetch(`/products/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ featured: !item.featured }),
      });
      notify(item.featured ? `Removed "${item.title}" from featured` : `Featured "${item.title}"`);
      load();
    } catch {
      notify('Could not update product (start NestJS backend)');
    }
  };

  const removeProduct = async (item: ProductItem) => {
    try {
      await apiFetch(`/products/${item.id}`, { method: 'DELETE' });
      notify(`Deleted "${item.title}"`);
      load();
    } catch {
      notify('Could not delete product');
    }
  };

  const activeCount = items.filter((i) => i.status === 'active').length;
  const draftCount = items.filter((i) => i.status === 'draft').length;
  const totalSales = items.reduce((sum, i) => sum + (i.salesCount || 0), 0);

  const visibleItems =
    statusFilter === 'all' ? items : items.filter((i) => i.status === statusFilter);

  return (
    <div className="w-full space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            {featuredOnly ? 'Featured' : 'All'}{' '}
            <span className="ed-dash-accent">Products.</span>
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            {featuredOnly
              ? 'Highlighted digital releases pinned to the top of your ZivanaHub storefront.'
              : 'Manage your e-books, UI kits, hosted courses, templates, and paid communities.'}
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Flat 4-Column Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#EFECE4]">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Products
          </p>
          <p className="text-2xl font-bold font-mono text-[#0B1628] mt-1">{items.length}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Live &amp; Active
          </p>
          <p className="text-2xl font-bold font-mono text-[#0D9488] mt-1">{activeCount}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Drafts
          </p>
          <p className="text-2xl font-bold font-mono text-[#0B1628] mt-1">{draftCount}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Sales
          </p>
          <p className="text-2xl font-bold font-mono text-[#0B1628] mt-1">{totalSales}</p>
        </div>
      </div>

      {/* High-Contrast Catalog Table Card */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, format, or category..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
            />
          </div>

          <div className="inline-flex items-center rounded-lg bg-[#F2F0EA] p-1 border border-[#E5E2D9] self-start sm:self-auto">
            {(['all', 'active', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0B1628] shadow-xs'
                    : 'text-[#475569] hover:text-[#0B1628]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#ECE9E0] bg-[#FAF9F6] text-[#475569] uppercase tracking-wider text-[11px] font-bold">
                <th className="py-3.5 pl-6 pr-4">Product</th>
                <th className="py-3.5 px-3">Format</th>
                <th className="py-3.5 px-3">Delivery</th>
                <th className="py-3.5 px-3">Price</th>
                <th className="py-3.5 px-3">Sales</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE5]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[#475569]">
                    Loading products...
                  </td>
                </tr>
              ) : visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6">
                    <div className="rounded-xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-10 px-6 text-center space-y-3">
                      <span className="h-11 w-11 rounded-xl bg-[#F2F0EA] text-[#0B1628] inline-flex items-center justify-center mx-auto">
                        <Package className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-bold text-[#0B1628]">
                        {featuredOnly ? 'No featured products yet' : 'No products found'}
                      </p>
                      <p className="text-xs text-[#475569] max-w-sm mx-auto">
                        {featuredOnly
                          ? 'Publish a digital product and star it to spotlight it at the top of your storefront.'
                          : 'Publish your first ebook, course, template, or community pass to start selling.'}
                      </p>
                      <Link
                        href="/products/new"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold transition"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Create product
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleItems.map((p) => {
                  const coverUrl = resolveAssetUrl(p.metadata?.coverUrl);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9F6] transition">
                      <td className="py-4 pl-6 pr-4">
                        <div className="flex items-center gap-3.5">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={p.title}
                              className="h-11 w-11 rounded-xl object-cover border border-[#E7E4DA] shrink-0"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-[#0B1628] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {p.title.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#0B1628] text-[14px] leading-snug truncate">
                              {p.title}
                            </p>
                            <p className="text-xs text-[#475569] mt-0.5 truncate">
                              {p.category} &middot; {p.group}
                              {p.metadata?.fileName ? ` · ${p.metadata.fileName}` : ''}
                              {p.availableKeysCount ? ` · ${p.availableKeysCount} keys` : ''}
                              {p.waitlistCount ? ` · ${p.waitlistCount} waitlisted` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-3">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-[#F2F0EA] border border-[#E5E2D9] text-[#0B1628] font-semibold text-xs whitespace-nowrap">
                          {p.format}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-[13px] font-medium text-[#334155] whitespace-nowrap">
                        {p.deliveryType}
                      </td>
                      <td className="py-4 px-3 font-mono text-[13.5px] font-bold text-[#0B1628] whitespace-nowrap">
                        {formatMoney(p.priceNgn, 'NGN')}
                      </td>
                      <td className="py-4 px-3 font-mono text-[13.5px] font-semibold text-[#1E293B]">
                        {p.salesCount}
                      </td>
                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                            p.status === 'active'
                              ? 'bg-[#E6F8F5] text-[#0D9488]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              p.status === 'active' ? 'bg-[#0D9488]' : 'bg-[#D97706]'
                            }`}
                          />
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 pl-3 pr-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(p.metadata?.preOrder || (p.waitlistCount || 0) > 0) && (
                            <button
                              type="button"
                              onClick={() => launchWaitlist(p)}
                              title="Launch & Notify Waitlist"
                              className="h-8 px-2.5 rounded-lg bg-[#E6F8F5] border border-[#B8EAE2] text-[#0D9488] hover:bg-[#0D9488] hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                            >
                              <BellRing className="h-3 w-3" /> Launch
                            </button>
                          )}
                          <Link
                            href={`/analytics?productId=${encodeURIComponent(p.id)}`}
                            title="Product Analytics"
                            className="h-8 w-8 rounded-lg bg-white border border-[#DFDCD1] text-[#64748B] hover:text-[#0F766E] hover:border-[#0F766E]/40 flex items-center justify-center transition"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href={`/products/${p.id}/edit`}
                            title="Edit Product, Keys & Waitlist"
                            className="h-8 w-8 rounded-lg bg-white border border-[#DFDCD1] text-[#64748B] hover:text-[#0B1628] hover:border-[#0B1628]/40 flex items-center justify-center transition"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEmbedProduct(p)}
                            title="Embed Buy Button / Widget"
                            className="h-8 w-8 rounded-lg bg-white border border-[#DFDCD1] text-[#64748B] hover:text-[#0B1628] hover:border-[#0B1628]/40 flex items-center justify-center transition cursor-pointer"
                          >
                            <Code2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => copyProductLink(p)}
                            title="Copy shareable product link"
                            className="h-8 w-8 rounded-lg bg-white border border-[#DFDCD1] text-[#64748B] hover:text-[#0B1628] hover:border-[#0B1628]/40 flex items-center justify-center transition cursor-pointer"
                          >
                            <Link2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFeatured(p)}
                            title={p.featured ? 'Remove from Featured' : 'Pin as Featured'}
                            className={`h-8 w-8 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                              p.featured
                                ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#B45309]'
                                : 'bg-white border-[#DFDCD1] text-[#64748B] hover:text-[#0B1628] hover:border-[#0B1628]/40'
                            }`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={p.featured ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProduct(p)}
                            title="Delete Product"
                            className="h-8 w-8 rounded-lg bg-white border border-[#DFDCD1] text-[#64748B] hover:text-[#DC2626] hover:border-[#DC2626]/40 flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Embeddable Buy Button / Widget Modal */}
      {embedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEmbedProduct(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white border border-[#E7E4DA] shadow-2xl p-6 sm:p-7 space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEmbedProduct(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] text-[#475569] hover:text-[#0B1628] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <h2 className="ed-serif text-2xl font-extrabold text-[#0B1628]">
                Embed <span className="ed-dash-accent">Widget.</span>
              </h2>
              <p className="text-xs text-[#475569] mt-1">
                Paste either snippet into WordPress, Webflow, Notion, or your personal portfolio for{' '}
                <strong className="text-[#0B1628]">{embedProduct.title}</strong>.
              </p>
            </div>

            {(() => {
              const buyUrl = `https://zivanahub.com/${handle || 'kemi'}/${embedProduct.slug}`;
              const embedUrl = `https://zivanahub.com/embed/${handle || 'kemi'}/${embedProduct.slug}`;
              const btnSnippet = `<a href="${buyUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:12px;background:#0B1628;color:#fff;font-family:system-ui,sans-serif;font-weight:700;font-size:14px;text-decoration:none;">Buy on ZivanaHub →</a>`;
              const iframeSnippet = `<iframe src="${embedUrl}" width="100%" height="360" style="max-width:440px;border:0;border-radius:16px;overflow:hidden;" loading="lazy"></iframe>`;
              return (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1628]">HTML Buy Button</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(btnSnippet);
                          setCopiedSnippet('btn');
                          notify('HTML button snippet copied!');
                          setTimeout(() => setCopiedSnippet(null), 2000);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] cursor-pointer"
                      >
                        {copiedSnippet === 'btn' ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedSnippet === 'btn' ? 'Copied' : 'Copy HTML'}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] font-mono text-[11px] text-[#334155] overflow-x-auto whitespace-pre-wrap break-all">
                      {btnSnippet}
                    </pre>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1628]">Iframe Product Card</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(iframeSnippet);
                          setCopiedSnippet('iframe');
                          notify('Iframe widget snippet copied!');
                          setTimeout(() => setCopiedSnippet(null), 2000);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] cursor-pointer"
                      >
                        {copiedSnippet === 'iframe' ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedSnippet === 'iframe' ? 'Copied' : 'Copy Iframe'}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] font-mono text-[11px] text-[#334155] overflow-x-auto whitespace-pre-wrap break-all">
                      {iframeSnippet}
                    </pre>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
