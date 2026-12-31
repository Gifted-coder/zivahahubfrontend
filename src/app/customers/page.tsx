'use client';

import React, { useEffect, useState } from 'react';
import { BadgeCheck, Download, Search, Users } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { downloadCsv } from '@/lib/csv';
import { useApp } from '@/components/AppContext';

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
  const { notify } = useApp();
  const [items, setItems] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: CustomerItem[] }>('/customers')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = items.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });

  const verifiedCount = items.filter((c) => c.verified).length;
  const totalLtv = items.reduce((sum, c) => sum + (c.totalSpentNgn || 0), 0);

  const handleExportCsv = () => {
    if (visible.length === 0) {
      notify('No customers to export');
      return;
    }
    downloadCsv(
      'zivanahub-customers.csv',
      ['Name', 'Email', 'Country', 'Orders', 'Lifetime Value (NGN)', 'Verified', 'Last Purchase'],
      visible.map((c) => [
        c.name,
        c.email,
        c.country,
        c.ordersCount,
        c.totalSpentNgn,
        c.verified ? 'Yes' : 'No',
        c.lastPurchaseAt,
      ]),
    );
    notify(`Exported ${visible.length} customer(s) to CSV`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Customers</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Customer directory and full purchase history across your storefront.
        </p>
      </div>

      {/* 3-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="zivana-card p-4 border-b-2 border-b-[#001F3F]">
          <p className="text-xs font-medium text-[#64686F]">All Contacts</p>
          <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">{items.length}</p>
        </div>
        <div className="zivana-card p-4">
          <p className="text-xs font-medium text-[#64686F]">Verified Buyers</p>
          <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">{verifiedCount}</p>
        </div>
        <div className="zivana-card p-4">
          <p className="text-xs font-medium text-[#64686F]">Total Lifetime Value</p>
          <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-1.5">
            {formatMoney(totalLtv, 'NGN')}
          </p>
        </div>
      </div>

      <div className="zivana-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, or country..."
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16191D] hover:bg-[#001F3F] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading customers...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-2.5">
            <span className="h-11 w-11 rounded-xl bg-[#EFEBF7] text-[#5B3CC4] inline-flex items-center justify-center mx-auto">
              <Users className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">
              {items.length === 0 ? 'No customers yet' : 'No customers match this search'}
            </p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              {items.length === 0
                ? 'Buyers appear here automatically after their first purchase or Fan Support contribution.'
                : 'Try clearing your search query above.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                {visible.map((c) => (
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
        )}
      </div>
    </div>
  );
}
