'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface DisputeItem {
  id: string;
  reference: string;
  customerName: string;
  productTitle: string;
  amountNgn: number;
  reason: string;
  status: string;
  openedAt: string;
  dueDate: string;
}

export default function DisputesPage() {
  const { notify } = useApp();
  const [items, setItems] = useState<DisputeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: DisputeItem[] }>('/sales/disputes');
      setItems(res.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resolveDispute = async (item: DisputeItem) => {
    try {
      await apiFetch(`/sales/disputes/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'resolved' }),
      });
      notify(`Dispute ${item.reference} marked as resolved`);
      load();
    } catch {
      notify('Could not update dispute');
    }
  };

  const pendingItems = items.filter((d) => d.status !== 'resolved');
  const totalAtRisk = pendingItems.reduce((sum, d) => sum + (d.amountNgn || 0), 0);

  const visible = items.filter((d) => {
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'resolved'
          ? d.status === 'resolved'
          : d.status !== 'resolved';
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.reference.toLowerCase().includes(q) ||
      d.customerName.toLowerCase().includes(q) ||
      d.reason.toLowerCase().includes(q) ||
      d.productTitle.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-baseline gap-2.5">
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Order <span className="ed-dash-accent">Disputes.</span>
          </h1>
          <span className="text-lg font-semibold text-[#8C9098] font-mono">{items.length}</span>
        </div>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Customer chargebacks and payment disputes appear here with response deadlines and evidence submission.
        </p>
      </div>

      {/* 3-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="zivana-card p-4 border-b-2 border-b-[#001F3F]">
          <p className="text-xs font-medium text-[#64686F]">No. of Chargebacks</p>
          <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">{items.length}</p>
        </div>
        <div className="zivana-card p-4">
          <p className="text-xs font-medium text-[#64686F]">Pending Responses</p>
          <p className="text-2xl font-extrabold font-mono text-[#D97736] mt-1.5">
            {pendingItems.length}
          </p>
        </div>
        <div className="zivana-card p-4">
          <p className="text-xs font-medium text-[#64686F]">Total at Risk (NGN)</p>
          <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">
            {formatMoney(totalAtRisk, 'NGN')}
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
              placeholder="Search by reference, customer, or reason..."
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
            />
          </div>

          <div className="inline-flex rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA]">
            {(['all', 'open', 'resolved'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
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

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading disputes...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-2.5">
            <span className="h-11 w-11 rounded-xl bg-[#FCEBEC] text-[#C23B4B] inline-flex items-center justify-center mx-auto">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">No chargebacks raised</p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Great news — there are zero payment disputes matching these filters. Any future disputes will appear here so you can respond quickly.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {visible.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-[#ECE9E0] bg-[#FCFBF9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                      d.status === 'resolved'
                        ? 'bg-[#E8EEF5] text-[#001F3F]'
                        : 'bg-[#FDF1E8] text-[#D97736]'
                    }`}
                  >
                    {d.status === 'resolved' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <ShieldAlert className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#16191D]">{d.reference}</span>
                      <span className="text-xs text-[#8C9098]">· {d.customerName}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#16191D] mt-0.5">{d.productTitle}</p>
                    <p className="text-xs text-[#64686F] mt-0.5">{d.reason}</p>
                    <p className="text-[11px] text-[#8C9098] mt-1">
                      Opened {d.openedAt} · Due {d.dueDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="font-mono font-bold text-sm text-[#16191D]">
                    {formatMoney(d.amountNgn, 'NGN')}
                  </span>
                  {d.status === 'resolved' ? (
                    <span className="px-3 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-semibold">
                      Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => resolveDispute(d)}
                      className="px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Submit Proof &amp; Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
