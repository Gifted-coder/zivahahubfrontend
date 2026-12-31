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
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Setup <span className="ed-dash-accent">Launchpad.</span>
        </h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Complete these steps to launch your ZivanaHub creator storefront at full speed
        </p>
      </div>

      <div className="zivana-card p-6 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#16191D]">
            {completed} of {items.length} completed
          </span>
          <span className="font-mono text-[#001F3F]">{percent}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F2F0EA] overflow-hidden">
          <div
            className="h-full rounded-full stripe-bar-teal transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="zivana-card p-5 flex items-center justify-between gap-4"
          >
            <button
              onClick={() => toggle(item)}
              className="flex items-start gap-3.5 text-left cursor-pointer"
            >
              {item.completed ? (
                <CheckCircle2 className="h-5 w-5 text-[#001F3F] shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-5 w-5 text-[#B5B2A8] shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-sm font-semibold ${
                    item.completed ? 'line-through text-[#8C9098]' : 'text-[#16191D]'
                  }`}
                >
                  {item.title}
                </p>
                <p className="text-xs text-[#64686F] mt-0.5">{item.description}</p>
              </div>
            </button>

            <Link
              href={item.actionHref}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F2F0EA] hover:bg-[#001F3F] hover:text-white text-xs font-semibold text-[#16191D] transition shrink-0"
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
