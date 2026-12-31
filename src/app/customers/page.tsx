'use client';

import React, { useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  country: string;
  totalSpentNgn: number;
  ordersCount: number;
  lastPurchaseAt: string;
  verified: boolean;
  tags: string[];
}

export default function CustomersPage() {
  const [items, setItems] = useState<CustomerItem[]>([]);

  useEffect(() => {
    apiFetch<{ items: CustomerItem[] }>('/customers')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Customers</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Verified buyers across Nigeria, Ghana, Kenya, and international markets
        </p>
      </div>

      <div className="zivana-card p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
              <th className="pb-3 font-semibold">Customer</th>
              <th className="pb-3 font-semibold">Country</th>
              <th className="pb-3 font-semibold">Orders</th>
              <th className="pb-3 font-semibold">Lifetime Value</th>
              <th className="pb-3 font-semibold">Segments</th>
              <th className="pb-3 font-semibold text-right">Last Purchase</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EFE8]">
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF9F6]">
                <td className="py-3.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#16191D]">
                    {c.name}
                    {c.verified && <BadgeCheck className="h-3.5 w-3.5 text-[#001F3F]" />}
                  </div>
                  <p className="text-[11px] text-[#8C9098]">{c.email}</p>
                </td>
                <td className="py-3.5 text-[#4B4F56]">{c.country}</td>
                <td className="py-3.5 font-mono text-[#16191D]">{c.ordersCount}</td>
                <td className="py-3.5 font-mono font-bold text-[#001F3F]">
                  {formatMoney(c.totalSpentNgn, 'NGN')}
                </td>
                <td className="py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {c.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-[#F2F0EA] text-[#4B4F56] text-[10.5px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 text-right text-[#64686F]">{c.lastPurchaseAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
