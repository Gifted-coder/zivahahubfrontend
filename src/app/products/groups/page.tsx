'use client';

import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface GroupItem {
  name: string;
  count: number;
  products: string[];
}

export default function ProductGroupsPage() {
  const [items, setItems] = useState<GroupItem[]>([]);

  useEffect(() => {
    apiFetch<{ items: GroupItem[] }>('/products/groups')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Product Groups</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Curated bundles and storefront collections for cross-selling
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((group) => (
          <div key={group.name} className="zivana-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-[#FDF1E8] text-[#D97736] flex items-center justify-center">
                  <Layers className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#16191D]">{group.name}</h2>
                  <p className="text-xs text-[#64686F]">{group.count} items in group</p>
                </div>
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
    </div>
  );
}
