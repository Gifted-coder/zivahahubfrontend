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
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Your <span className="ed-dash-accent">Customers.</span>
        </h1>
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

      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, or country..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#475569]">Loading customers...</div>
        ) : visible.length === 0 ? (
          <div className="p-6">
            <div className="rounded-xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-12 px-6 text-center space-y-2.5">
              <span className="h-11 w-11 rounded-xl bg-[#F2F0EA] text-[#0B1628] inline-flex items-center justify-center mx-auto">
                <Users className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold text-[#0B1628]">
                {items.length === 0 ? 'No customers yet' : 'No customers match this search'}
              </p>
              <p className="text-xs text-[#475569] max-w-sm mx-auto">
                {items.length === 0
                  ? 'Buyers appear here automatically after their first purchase or Fan Support contribution.'
                  : 'Try clearing your search query above.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#ECE9E0] bg-[#FAF9F6] text-[#475569] uppercase tracking-wider text-[11px] font-bold">
                  <th className="py-3.5 pl-6 pr-3">Customer</th>
                  <th className="py-3.5 px-3">Country</th>
                  <th className="py-3.5 px-3">Orders</th>
                  <th className="py-3.5 px-3">Lifetime Value</th>
                  <th className="py-3.5 px-3">Segments</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Last Purchase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5]">
                {visible.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF9F6] transition">
                    <td className="py-4 pl-6 pr-3">
                      <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#0B1628]">
                        {c.name}
                        {c.verified && <BadgeCheck className="h-4 w-4 text-[#0D9488]" />}
                      </div>
                      <p className="text-xs text-[#475569] mt-0.5">{c.email}</p>
                    </td>
                    <td className="py-4 px-3 text-[13px] font-medium text-[#334155]">{c.country}</td>
                    <td className="py-4 px-3 font-mono text-[13.5px] font-semibold text-[#0B1628]">
                      {c.ordersCount}
                    </td>
                    <td className="py-4 px-3 font-mono text-[13.5px] font-bold text-[#0B1628]">
                      {formatMoney(c.totalSpentNgn, 'NGN')}
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        {c.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-md bg-[#F2F0EA] border border-[#E5E2D9] text-[#0B1628] text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 pl-3 pr-6 text-right font-mono text-[12.5px] font-medium text-[#334155]">
                      {c.lastPurchaseAt}
                    </td>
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
