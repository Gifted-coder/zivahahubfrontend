'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, formatMoney } from '@/lib/api';

interface SaleItem {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  format: string;
  grossNgn: number;
  feeNgn: number;
  netNgn: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

export function SalesLedgerView({ title, subtitle }: { title: string; subtitle: string }) {
  const [items, setItems] = useState<SaleItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'clearing'>('all');

  useEffect(() => {
    apiFetch<{ items: SaleItem[] }>('/sales')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]));
  }, []);

  const visible = items.filter((s) => (statusFilter === 'all' ? true : s.status === statusFilter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">{title}</h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">{subtitle}</p>
        </div>
        <div className="inline-flex rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA] self-start">
          {(['all', 'paid', 'clearing'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#001F3F] text-white'
                  : 'text-[#64686F] hover:text-[#16191D]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="zivana-card p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
              <th className="pb-3 font-semibold">Reference</th>
              <th className="pb-3 font-semibold">Buyer</th>
              <th className="pb-3 font-semibold">Product</th>
              <th className="pb-3 font-semibold">Channel</th>
              <th className="pb-3 font-semibold">Gross</th>
              <th className="pb-3 font-semibold">Net Proceeds</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EFE8]">
            {visible.map((s) => (
              <tr key={s.id} className="hover:bg-[#FAF9F6]">
                <td className="py-3.5 font-mono font-semibold text-[#16191D]">{s.reference}</td>
                <td className="py-3.5">
                  <p className="font-semibold text-[#16191D]">{s.customerName}</p>
                  <p className="text-[11px] text-[#8C9098]">{s.customerEmail}</p>
                </td>
                <td className="py-3.5 text-[#4B4F56]">{s.productTitle}</td>
                <td className="py-3.5 text-[#64686F]">{s.paymentMethod}</td>
                <td className="py-3.5 font-mono text-[#64686F]">{formatMoney(s.grossNgn, 'NGN')}</td>
                <td className="py-3.5 font-mono font-bold text-[#001F3F]">
                  {formatMoney(s.netNgn, 'NGN')}
                </td>
                <td className="py-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      s.status === 'paid'
                        ? 'bg-[#E8EEF5] text-[#001F3F]'
                        : 'bg-[#FDF1E8] text-[#D97736]'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="py-3.5 text-right text-[#64686F]">{s.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
