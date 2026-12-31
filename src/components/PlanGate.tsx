'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Crown, Lock, Sparkles } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from './AppContext';

interface MyPlan {
  planKey: string;
  name: string;
  features: string[];
  available?: { key: string; name: string; monthlyNgn: number }[];
}

export function PlanGate({
  feature,
  requiredPlan = 'pro',
  title,
  description,
  children,
}: {
  feature: string;
  requiredPlan?: 'pro' | 'turbo';
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const { notify } = useApp();
  const [plan, setPlan] = useState<MyPlan | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    apiFetch<MyPlan>('/plans/me')
      .then((res) => setPlan(res))
      .catch(() => setPlan({ planKey: 'pro', name: 'Pro', features: [feature] }));
  }, [feature]);

  if (!plan) {
    return (
      <div className="zivana-card p-10 text-center text-xs text-[#64686F]">
        Checking your plan entitlements...
      </div>
    );
  }

  if (plan.features.includes(feature)) {
    return <>{children}</>;
  }

  const targetPlan = plan.available?.find((p) => p.key === requiredPlan);
  const targetLabel = targetPlan?.name || (requiredPlan === 'turbo' ? 'Turbo' : 'Pro');
  const targetPrice = targetPlan?.monthlyNgn || (requiredPlan === 'turbo' ? 23000 : 12000);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await apiFetch<{
        mode: 'paystack_redirect' | 'instant';
        authorizationUrl?: string;
      }>('/plans/upgrade', {
        method: 'POST',
        body: JSON.stringify({ planKey: requiredPlan, cycle: 'monthly' }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      notify(`Upgraded to ${targetLabel} plan!`);
      window.location.reload();
    } catch (err: any) {
      notify(err?.message || 'Could not start plan upgrade');
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="zivana-card p-8 sm:p-10 text-center space-y-5 border-2 border-[#001F3F]/15">
        <div className="h-14 w-14 rounded-2xl bg-[#001F3F] text-[#F4A261] flex items-center justify-center mx-auto shadow-md">
          <Lock className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF1E8] text-[#D97736] text-[11px] font-extrabold uppercase tracking-wider">
            <Crown className="h-3.5 w-3.5" /> {targetLabel} Plan Feature
          </span>
          <h1 className="text-2xl font-extrabold text-[#001F3F]">{title}</h1>
          <p className="text-sm text-[#525D73] max-w-md mx-auto leading-relaxed">{description}</p>
        </div>

        <div className="rounded-2xl bg-[#F7F6F2] border border-[#E5E2D9] p-4 max-w-sm mx-auto text-xs text-[#4B4F56]">
          You are currently on the <strong className="text-[#001F3F]">{plan.name}</strong> plan.
          Upgrade to <strong className="text-[#001F3F]">{targetLabel}</strong> (
          <strong className="font-mono">{formatMoney(targetPrice, 'NGN')}/mo</strong>) to unlock
          this feature immediately.
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleUpgrade}
            disabled={upgrading}
            className="px-6 py-3 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F4A261]" />
            {upgrading ? 'Opening Paystack...' : `Upgrade to ${targetLabel}`}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <Link
            href="/pricing"
            className="px-5 py-3 rounded-full border border-[#DFDCD1] bg-white hover:bg-[#FAF9F6] text-xs font-bold text-[#001F3F]"
          >
            Compare All Plans
          </Link>
        </div>
      </div>
    </div>
  );
}
