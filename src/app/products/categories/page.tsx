'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderOpen, Plus, Search } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface CategoryItem {
  name: string;
  count: number;
  revenueNgn: number;
}

export default function ProductCategoriesPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: CategoryItem[] }>('/products/categories')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = items.filter((c) =>
    !query.trim() ? true : c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Product <span className="ed-dash-accent">Categories.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Organize your storefront catalog into clean browsable categories.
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

      <div className="zivana-card p-5 space-y-5">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading categories...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-3">
            <span className="h-11 w-11 rounded-xl bg-[#E8EEF5] text-[#001F3F] inline-flex items-center justify-center mx-auto">
              <FolderOpen className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">No product categories yet</p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Categories appear automatically as soon as you publish your first digital product, course, or event pass.
            </p>
            <Link
              href="/products/new"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Create product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((cat) => (
              <div
                key={cat.name}
                className="rounded-2xl border border-[#ECE9E0] bg-[#FCFBF9] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                    <FolderOpen className="h-5 w-5" />
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#F2F0EA] text-xs font-semibold text-[#16191D]">
                    {cat.count} {cat.count === 1 ? 'product' : 'products'}
                  </span>
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#16191D]">{cat.name}</h2>
                  <p className="text-xs text-[#64686F] mt-1">
                    Total revenue:{' '}
                    <span className="font-mono font-bold text-[#001F3F]">
                      {formatMoney(cat.revenueNgn, 'NGN')}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
