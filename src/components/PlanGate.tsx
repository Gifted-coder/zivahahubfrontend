'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Lock, ShieldCheck } from 'lucide-react';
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
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-10 text-center text-sm text-[#475569]">
        Checking your plan entitlements...
      </div>
    );
  }

  if (plan.features.includes(feature)) {
    return <>{children}</>;
  }

  const targetPlan = plan.available?.find((p) => p.key === requiredPlan);
  const targetLabel = targetPlan?.name || (requiredPlan === 'turbo' ? 'Turbo' : 'Pro');
  const targetPrice = targetPlan?.monthlyNgn || (requiredPlan === 'turbo' ? 25000 : 10000);

  const words = title.trim().split(' ');
  const leadTitle = words.slice(0, -1).join(' ');
  const accentWord = words[words.length - 1] || title;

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
    <div className="w-full max-w-4xl mx-auto py-8">
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: High-Contrast Feature Explanation */}
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#F2F0EA] border border-[#E5E2D9] text-xs font-bold text-[#0B1628]">
            <Lock className="h-3.5 w-3.5 text-[#0D9488]" />
            {targetLabel} Plan Feature
          </div>

          <div className="space-y-3">
            <h1 className="ed-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1628] leading-[1.15]">
              {leadTitle ? (
                <>
                  {leadTitle} <span className="ed-dash-accent">{accentWord}.</span>
                </>
              ) : (
                <span className="ed-dash-accent">{accentWord}.</span>
              )}
            </h1>
            <p className="text-[14.5px] text-[#334155] leading-relaxed">{description}</p>
          </div>

          <div className="pt-4 border-t border-[#F0EDE5] space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Included with ZivanaHub {targetLabel}
            </p>
            <ul className="space-y-2.5 text-[13.5px] text-[#1E293B]">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                <span>Instant unlock of {title} on your active storefront</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                <span>Unlimited published products, collections &amp; standalone sales pages</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                <span>Lower per-sale transaction fees with automated T+1 bank payouts</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Clean Upgrade Action Panel */}
        <div className="lg:col-span-5 bg-[#FAF9F6] border-t lg:border-t-0 lg:border-l border-[#ECE9E0] p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs pb-4 border-b border-[#E7E4DA]">
              <span className="font-medium text-[#475569]">Current plan</span>
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#DFDCD1] font-bold text-[#0B1628]">
                ZivanaHub {plan.name}
              </span>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                ZivanaHub {targetLabel}
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-3xl font-extrabold font-mono tracking-tight text-[#0B1628]">
                  {formatMoney(targetPrice, 'NGN')}
                </span>
                <span className="text-xs font-medium text-[#475569]">/ month</span>
              </div>
              <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                Unlocks immediately after Paystack confirmation. Switch or cancel anytime.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full h-11 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {upgrading ? 'Opening Paystack...' : `Upgrade to ${targetLabel}`}
              {!upgrading && <ArrowRight className="h-3.5 w-3.5" />}
            </button>

            <Link
              href="/billing"
              className="w-full h-10 rounded-xl border border-[#D8D4C8] bg-white hover:bg-[#F5F3EE] text-xs font-bold text-[#0B1628] inline-flex items-center justify-center transition"
            >
              Compare All Plans
            </Link>

            <p className="text-[11px] text-center text-[#475569] flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
              Secured via Paystack &middot; Cancel anytime
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
