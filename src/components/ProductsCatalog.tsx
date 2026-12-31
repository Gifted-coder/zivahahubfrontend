'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Plus, Search, Star, Trash2 } from 'lucide-react';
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
  } | null;
}

export function ProductsCatalog({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const { notify } = useApp();
  const [items, setItems] = useState<ProductItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">
            {featuredOnly ? 'Featured Products' : 'All Products'}
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            {featuredOnly
              ? 'Highlighted digital releases pinned to the top of your ZivanaHub storefront'
              : 'Manage your e-books, UI kits, hosted courses, templates, and paid communities'}
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition self-start"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <div className="zivana-card p-5 space-y-4">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, format, or category..."
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                <th className="pb-3 font-semibold">Product</th>
                <th className="pb-3 font-semibold">Format</th>
                <th className="pb-3 font-semibold">Delivery</th>
                <th className="pb-3 font-semibold">Price</th>
                <th className="pb-3 font-semibold">Sales</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#8C9098]">
                    Loading products...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12">
                    <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-10 px-6 text-center space-y-3">
                      <span className="h-11 w-11 rounded-xl bg-[#FCEBEC] text-[#C23B4B] inline-flex items-center justify-center mx-auto">
                        <Package className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-bold text-[#16191D]">
                        {featuredOnly ? 'No featured products yet' : 'No published products yet'}
                      </p>
                      <p className="text-xs text-[#64686F] max-w-sm mx-auto">
                        {featuredOnly
                          ? 'Publish a digital product and star it to spotlight it at the top of your storefront.'
                          : 'Publish your first ebook, course, template, or community pass to start selling.'}
                      </p>
                      <Link
                        href="/products/new"
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Create product
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((p) => {
                  const coverUrl = resolveAssetUrl(p.metadata?.coverUrl);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={p.title}
                              className="h-11 w-11 rounded-xl object-cover border border-[#E7E4DA] shrink-0"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#001F3F] to-[#1D4E89] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {p.title.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-[#16191D] text-[13px] truncate">
                              {p.title}
                            </p>
                            <p className="text-[11px] text-[#8C9098] truncate">
                              {p.category} · {p.group}
                              {p.metadata?.fileName ? ` · 📄 ${p.metadata.fileName}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2F0EA] text-[#16191D] font-medium text-[11px]">
                        {p.format}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#4B4F56]">{p.deliveryType}</td>
                    <td className="py-3.5 font-mono font-semibold text-[#16191D]">
                      {formatMoney(p.priceNgn, 'NGN')}
                    </td>
                    <td className="py-3.5 font-mono text-[#4B4F56]">{p.salesCount}</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === 'active'
                            ? 'bg-[#E8EEF5] text-[#001F3F]'
                            : 'bg-[#FDF1E8] text-[#D97736]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => toggleFeatured(p)}
                          title="Toggle Featured"
                          className={`h-7 w-7 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                            p.featured
                              ? 'bg-[#FDF1E8] border-[#D97736]/40 text-[#D97736]'
                              : 'bg-white border-[#E7E4DA] text-[#8C9098] hover:text-[#16191D]'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" fill={p.featured ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          onClick={() => removeProduct(p)}
                          title="Delete Product"
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E4DA] text-[#8C9098] hover:text-[#E76F51] flex items-center justify-center transition cursor-pointer"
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
    </div>
  );
}
