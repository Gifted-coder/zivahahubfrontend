'use client';

import React, { useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface CategoryItem {
  name: string;
  count: number;
  revenueNgn: number;
}

export default function ProductCategoriesPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);

  useEffect(() => {
    apiFetch<{ items: CategoryItem[] }>('/products/categories')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Product Categories</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Organize your storefront catalog so buyers can filter by topic
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((cat) => (
          <div key={cat.name} className="zivana-card p-5 flex flex-col justify-between gap-4">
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
    </div>
  );
}
