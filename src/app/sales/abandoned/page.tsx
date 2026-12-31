'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, MailCheck, Search, Send, ShoppingBag } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { downloadCsv } from '@/lib/csv';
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
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [runningAuto, setRunningAuto] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: AbandonedItem[] }>('/sales/abandoned');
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

  const visible = items.filter((item) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      item.customerName.toLowerCase().includes(q) ||
      item.customerEmail.toLowerCase().includes(q) ||
      item.productTitle.toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    if (visible.length === 0) {
      notify('No abandoned checkouts to export');
      return;
    }
    downloadCsv(
      'zivanahub-abandoned-checkouts.csv',
      ['Buyer', 'Email', 'Product', 'Stage', 'Value (NGN)', 'When', 'Recovery Sent'],
      visible.map((i) => [
        i.customerName,
        i.customerEmail,
        i.productTitle,
        i.stage,
        i.amountNgn,
        i.abandonedAt,
        i.recoverySent ? 'Yes' : 'No',
      ]),
    );
    notify(`Exported ${visible.length} abandoned checkout(s) to CSV`);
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
            <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
              Abandoned <span className="ed-dash-accent">Checkouts.</span>
            </h1>
            <p className="text-[13.5px] text-[#64686F] mt-0.5">
              Incomplete orders where a customer started checkout without finishing payment.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1.5 rounded-full bg-[#E7F5EE] text-[#147A52] text-[11px] font-bold">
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

        {/* 2-Card Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="zivana-card p-5">
            <p className="text-xs font-medium text-[#64686F]">Abandoned Checkouts</p>
            <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">{items.length}</p>
            <p className="text-[11px] text-[#8C9098] mt-0.5">Open checkout drop-offs</p>
          </div>
          <div className="zivana-card p-5">
            <p className="text-xs font-medium text-[#64686F]">Direct Recovery Emails</p>
            <p className="text-2xl font-extrabold text-[#147A52] mt-1.5">Ready</p>
            <p className="text-[11px] text-[#8C9098] mt-0.5">
              15-minute auto-recovery &amp; 1-click manual reminders enabled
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
                placeholder="Search by product, buyer name, or email..."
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
            <div className="py-12 text-center text-xs text-[#8C9098]">Loading checkouts...</div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-2.5">
              <span className="h-11 w-11 rounded-xl bg-[#FEF4E6] text-[#B86A11] inline-flex items-center justify-center mx-auto">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold text-[#16191D]">No abandoned checkouts</p>
              <p className="text-xs text-[#64686F] max-w-sm mx-auto">
                Incomplete checkouts appear here automatically when a buyer drops off before paying.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
                  {visible.map((item) => (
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
          )}
        </div>
      </div>
    </PlanGate>
  );
}
