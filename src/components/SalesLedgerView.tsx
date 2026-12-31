'use client';

import React, { useEffect, useState } from 'react';
import { Download, FileText, Receipt, Search } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { downloadCsv } from '@/lib/csv';
import { useApp } from '@/components/AppContext';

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

export function SalesLedgerView({
  title,
  subtitle,
  variant = 'sales',
}: {
  title: string;
  subtitle: string;
  variant?: 'sales' | 'orders';
}) {
  const { notify } = useApp();
  const [items, setItems] = useState<SaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'clearing' | 'refunded'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: SaleItem[] }>('/sales')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = items.filter((s) => {
    const matchesStatus = statusFilter === 'all' ? true : s.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.reference.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.customerEmail.toLowerCase().includes(q) ||
      s.productTitle.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const paidCount = items.filter((s) => s.status === 'paid').length;
  const pendingCount = items.filter((s) => s.status === 'clearing' || s.status === 'pending').length;
  const refundedCount = items.filter((s) => s.status === 'refunded').length;

  const handleExportCsv = () => {
    if (visible.length === 0) {
      notify('No records to export');
      return;
    }
    downloadCsv(
      variant === 'orders' ? 'zivanahub-orders.csv' : 'zivanahub-sales.csv',
      ['Reference', 'Buyer Name', 'Buyer Email', 'Product', 'Channel', 'Gross (NGN)', 'Fee (NGN)', 'Net (NGN)', 'Status', 'Date'],
      visible.map((s) => [
        s.reference,
        s.customerName,
        s.customerEmail,
        s.productTitle,
        s.paymentMethod,
        s.grossNgn,
        s.feeNgn,
        s.netNgn,
        s.status,
        s.createdAt,
      ]),
    );
    notify(`Exported ${visible.length} record(s) to CSV`);
  };

  const handlePrintStatement = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">{title}</h1>
            <span className="text-lg font-semibold text-[#8C9098] font-mono">{items.length}</span>
          </div>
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

      {/* Orders 4-Card KPI Summary Strip */}
      {variant === 'orders' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'All Orders', value: items.length, filter: 'all' as const },
            { label: 'Pending Payment', value: pendingCount, filter: 'clearing' as const },
            { label: 'Paid & Fulfilled', value: paidCount, filter: 'paid' as const },
            { label: 'Refunded', value: refundedCount, filter: 'refunded' as const },
          ].map((card) => {
            const active = statusFilter === card.filter;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => setStatusFilter(card.filter)}
                className={`zivana-card p-4 text-left transition cursor-pointer border-b-2 ${
                  active ? 'border-b-[#001F3F]' : 'border-b-transparent hover:border-b-[#D5D2C8]'
                }`}
              >
                <p className="text-xs font-medium text-[#64686F]">{card.label}</p>
                <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">
                  {card.value}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Export Toolbar */}
      <div className="zivana-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                variant === 'orders'
                  ? 'Search by reference, customer, email, or product...'
                  : 'Search by product, customer, or reference...'
              }
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16191D] hover:bg-[#001F3F] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            {variant === 'sales' && (
              <button
                type="button"
                onClick={handlePrintStatement}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] hover:border-[#001F3F] text-[#16191D] text-xs font-semibold transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                Sales Statement
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading records...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-2.5">
            <span className="h-11 w-11 rounded-xl bg-[#EFEBF7] text-[#5B3CC4] inline-flex items-center justify-center mx-auto">
              <Receipt className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">
              {variant === 'orders' ? 'No orders match these filters' : 'No sales match these filters'}
            </p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              {items.length === 0
                ? 'Share your storefront checkout link to start receiving verified sales and instant receipts.'
                : 'Try clearing your search filter or switching the status tab above.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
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
        )}
      </div>
    </div>
  );
}
