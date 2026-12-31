'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, Plus, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface GroupItem {
  name: string;
  count: number;
  products: string[];
}

export default function ProductGroupsPage() {
  const [items, setItems] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: GroupItem[] }>('/products/groups')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = items.filter((g) =>
    !query.trim() ? true : g.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Product <span className="ed-dash-accent">Groups.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Group multiple digital products together for cohesive collections and checkout cross-selling.
          </p>
        </div>

        <Link
          href="/products/new"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition self-start"
        >
          <Plus className="h-4 w-4" />
          Add Product to Group
        </Link>
      </div>

      <div className="zivana-card p-5 space-y-5">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search product groups..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading product groups...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-3">
            <span className="h-11 w-11 rounded-xl bg-[#E7F5EE] text-[#147A52] inline-flex items-center justify-center mx-auto">
              <Layers className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">No product groups yet</p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Assign a collection name when creating products to bundle them into storefront groups and upsell bumps.
            </p>
            <Link
              href="/products/new"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#16191D] hover:bg-[#001F3F] text-white text-xs font-semibold transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visible.map((group) => (
              <div
                key={group.name}
                className="rounded-2xl border border-[#ECE9E0] bg-[#FCFBF9] p-5 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-[#FDF1E8] text-[#D97736] flex items-center justify-center">
                    <Layers className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#16191D]">{group.name}</h2>
                    <p className="text-xs text-[#64686F]">{group.count} items in group</p>
                  </div>
                </div>
                <ul className="space-y-2 border-t border-[#F0EDE5] pt-3">
                  {group.products.map((title) => (
                    <li key={title} className="text-xs text-[#4B4F56] flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#001F3F]" />
                      {title}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
