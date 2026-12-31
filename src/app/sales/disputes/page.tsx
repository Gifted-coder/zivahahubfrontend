'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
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

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: DisputeItem[] }>('/sales/disputes');
      setItems(res.items);
    } catch {
      setItems([]);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Disputes</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Respond to chargebacks and buyer access claims with automatic delivery proof
        </p>
      </div>

      <div className="space-y-4">
        {items.map((d) => (
          <div
            key={d.id}
            className="zivana-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
    </div>
  );
}
