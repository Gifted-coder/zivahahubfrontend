'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface LaunchpadItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  actionHref: string;
  actionLabel: string;
}

export default function LaunchpadPage() {
  const { notify } = useApp();
  const [items, setItems] = useState<LaunchpadItem[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: LaunchpadItem[] }>('/workspace/launchpad');
      setItems(res.items);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (item: LaunchpadItem) => {
    try {
      await apiFetch(`/workspace/launchpad/${item.id}`, { method: 'PATCH' });
      notify(item.completed ? 'Marked step incomplete' : 'Launchpad step completed!');
      load();
    } catch {
      notify('Could not update launchpad');
    }
  };

  const completed = items.filter((i) => i.completed).length;
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0;

  return (
    <div className="w-full max-w-4xl space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Setup <span className="ed-dash-accent">Launchpad.</span>
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            Complete these steps to launch your ZivanaHub creator storefront at full speed.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-lg bg-white border border-[#E5E2D9] font-mono text-xs font-bold text-[#0B1628] self-start sm:self-auto">
          {completed} / {items.length} done ({percent}%)
        </span>
      </div>

      {/* Progress Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#0B1628]">Storefront Launch Readiness</span>
          <span className="font-mono font-bold text-[#0D9488]">{percent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#EFECE4] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0D9488] transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Checklist Container */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5] overflow-hidden">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition"
          >
            <button
              type="button"
              onClick={() => toggle(item)}
              className="flex items-start gap-3.5 text-left cursor-pointer"
            >
              {item.completed ? (
                <CheckCircle2 className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-5 w-5 text-[#94A3B8] shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-[14px] font-bold ${
                    item.completed ? 'line-through text-[#64748B]' : 'text-[#0B1628]'
                  }`}
                >
                  {item.title}
                </p>
                <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{item.description}</p>
              </div>
            </button>

            <Link
              href={item.actionHref}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition shrink-0 self-start sm:self-auto ${
                item.completed
                  ? 'bg-[#F5F3EE] text-[#475569] border border-[#E5E2D9] hover:text-[#0B1628]'
                  : 'bg-[#0B1628] hover:bg-[#162642] text-white'
              }`}
            >
              {item.actionLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
