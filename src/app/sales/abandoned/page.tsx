'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { MailCheck, Send } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PlanGate } from '@/components/PlanGate';

interface AbandonedItem {
  id: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  amountNgn: number;
  stage: string;
  abandonedAt: string;
  recoverySent: boolean;
}

export default function AbandonedCheckoutsPage() {
  const { notify } = useApp();
  const [items, setItems] = useState<AbandonedItem[]>([]);
  const [runningAuto, setRunningAuto] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: AbandonedItem[] }>('/sales/abandoned');
      setItems(res.items);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendRecovery = async (item: AbandonedItem) => {
    try {
      await apiFetch(`/sales/abandoned/${item.id}/remind`, { method: 'PATCH' });
      notify(`Recovery email sent to ${item.customerEmail}`);
      load();
    } catch {
      notify('Could not trigger recovery email');
    }
  };

  const runAutoRecovery = async () => {
    setRunningAuto(true);
    try {
      const res = await apiFetch<{ processed: number; sent: number }>(
        '/sales/abandoned/run-recovery',
        { method: 'POST' },
      );
      notify(`Auto-recovery finished: ${res.sent} of ${res.processed} reminder(s) sent`);
      load();
    } catch {
      notify('Could not run auto-recovery');
    } finally {
      setRunningAuto(false);
    }
  };

  return (
    <PlanGate
      feature="abandoned_cart"
      requiredPlan="pro"
      title="Automated Abandoned Cart Recovery"
      description="Win back unpaid checkouts automatically with our 15-minute background recovery cron and one-click reminder emails."
    >
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">
            Abandoned Checkouts
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Automatic background recovery runs every 15 minutes for unpaid checkouts older than 1 hour
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1.5 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[11px] font-bold">
            Auto-Cron Active
          </span>
          <button
            onClick={runAutoRecovery}
            disabled={runningAuto}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {runningAuto ? 'Running...' : 'Run Auto-Recovery Now'}
          </button>
        </div>
      </div>

      <div className="zivana-card p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
              <th className="pb-3 font-semibold">Buyer</th>
              <th className="pb-3 font-semibold">Product</th>
              <th className="pb-3 font-semibold">Drop-off Stage</th>
              <th className="pb-3 font-semibold">Value</th>
              <th className="pb-3 font-semibold">When</th>
              <th className="pb-3 font-semibold text-right">Recovery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EFE8]">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#FAF9F6]">
                <td className="py-3.5">
                  <p className="font-semibold text-[#16191D]">{item.customerName}</p>
                  <p className="text-[11px] text-[#8C9098]">{item.customerEmail}</p>
                </td>
                <td className="py-3.5 text-[#4B4F56]">{item.productTitle}</td>
                <td className="py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDF1E8] text-[#D97736] text-[11px] font-semibold">
                    {item.stage}
                  </span>
                </td>
                <td className="py-3.5 font-mono font-semibold text-[#16191D]">
                  {formatMoney(item.amountNgn, 'NGN')}
                </td>
                <td className="py-3.5 text-[#64686F]">{item.abandonedAt}</td>
                <td className="py-3.5 text-right">
                  {item.recoverySent ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#001F3F]">
                      <MailCheck className="h-3.5 w-3.5" /> Reminder sent
                    </span>
                  ) : (
                    <button
                      onClick={() => sendRecovery(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-[11px] font-semibold transition cursor-pointer"
                    >
                      <Send className="h-3 w-3" /> Send Recovery
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </PlanGate>
  );
}
