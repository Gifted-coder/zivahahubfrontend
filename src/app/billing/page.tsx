'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Receipt,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface PlanConfigItem {
  key: string;
  name: string;
  monthlyNgn: number;
  salesFeePercent?: number;
  fanSupportFeePercent?: number;
  maxProducts: number;
  features: string[];
}

interface MyPlanResponse {
  key: string;
  name: string;
  monthlyNgn: number;
  salesFeePercent?: number;
  fanSupportFeePercent?: number;
  maxProducts: number;
  features: string[];
  planExpiresAt?: string | null;
  available?: PlanConfigItem[];
}

interface UsageCounts {
  products: number;
  featured: number;
  groups: number;
  salesPages: number;
}

const FEATURE_LABELS: Record<string, string> = {
  hosted_courses: 'Hosted video courses & Bunny CDN streaming',
  course_drip: 'Automated course drip schedules',
  telegram_communities: 'Automated Telegram paid communities',
  whatsapp_communities: 'Automated WhatsApp group invites',
  bookings_1on1: '1:1 paid bookings & live calendar slots',
  event_qr_tickets: 'Event tickets & door QR check-in scanner',
  bundles_order_bumps: 'Product bundles & 1-click checkout order bumps',
  abandoned_recovery: 'Automated abandoned checkout recovery emails',
  pixels_crm: 'Meta Pixel, GA4, Kit & Mailchimp sync',
  custom_domain: 'Custom domain & white-label branding',
  sales_pages: 'Standalone long-form sales landing pages',
  affiliate_network: 'Creator affiliate network & commission tracking',
};

export default function PlanAndBillingPage() {
  const { notify } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');
  const [planData, setPlanData] = useState<MyPlanResponse | null>(null);
  const [selectedUpgradeKey, setSelectedUpgradeKey] = useState<string>('pro');
  const [usage, setUsage] = useState<UsageCounts>({
    products: 0,
    featured: 0,
    groups: 0,
    salesPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  const loadBilling = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, productsRes, groupsRes, pagesRes] = await Promise.all([
        apiFetch<MyPlanResponse>('/plans/me'),
        apiFetch<{ items: { featured?: boolean }[] }>('/products').catch(() => ({ items: [] })),
        apiFetch<{ items: unknown[] }>('/products/groups').catch(() => ({ items: [] })),
        apiFetch<{ items: unknown[] }>('/sales-pages').catch(() => ({ items: [] })),
      ]);

      setPlanData(meRes);
      if (meRes.key === 'pro') {
        setSelectedUpgradeKey('turbo');
      } else if (meRes.key === 'turbo') {
        setSelectedUpgradeKey('turbo');
      } else {
        setSelectedUpgradeKey('pro');
      }

      const prodList = productsRes.items || [];
      setUsage({
        products: prodList.length,
        featured: prodList.filter((p) => p.featured).length,
        groups: (groupsRes.items || []).length,
        salesPages: (pagesRes.items || []).length,
      });
    } catch {
      setPlanData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const availablePlans = planData?.available || [];
  const currentKey = (planData?.key || 'starter').toLowerCase();
  const currentName = planData?.name || 'Starter';
  const currentFee = planData?.salesFeePercent ?? (currentKey === 'turbo' ? 3 : currentKey === 'pro' ? 4 : 5);
  const currentSupportFee = planData?.fanSupportFeePercent ?? 5;

  const paidPlans = availablePlans.filter((p) => p.monthlyNgn > 0);
  const targetPlan =
    paidPlans.find((p) => p.key === selectedUpgradeKey) ||
    paidPlans[0] || {
      key: 'pro',
      name: 'Pro',
      monthlyNgn: 12000,
      salesFeePercent: 4,
      fanSupportFeePercent: 5,
      maxProducts: -1,
      features: [
        'hosted_courses',
        'course_drip',
        'telegram_communities',
        'bookings_1on1',
        'event_qr_tickets',
        'pixels_crm',
      ],
    };

  const displayPriceNgn =
    billingCycle === 'annually'
      ? Math.round(targetPlan.monthlyNgn * 12 * 0.8)
      : targetPlan.monthlyNgn;

  const monthlyEquivalentNgn =
    billingCycle === 'annually' ? Math.round(displayPriceNgn / 12) : targetPlan.monthlyNgn;

  const handleUpgrade = async () => {
    if (currentKey === targetPlan.key) {
      notify(`You are already on the ZivanaHub ${targetPlan.name} plan`);
      return;
    }
    setUpgrading(true);
    try {
      const res = await apiFetch<{
        mode: string;
        authorizationUrl?: string;
        planKey?: string;
      }>('/plans/upgrade', {
        method: 'POST',
        body: JSON.stringify({
          planKey: targetPlan.key,
          cycle: billingCycle,
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      notify(`Upgraded workspace to ZivanaHub ${targetPlan.name}`);
      loadBilling();
    } catch (err: any) {
      notify(err?.message || 'Could not start plan upgrade');
    } finally {
      setUpgrading(false);
    }
  };

  const maxProducts = planData?.maxProducts ?? (currentKey === 'starter' ? 10 : -1);
  const maxFeatured = currentKey === 'starter' ? 2 : -1;
  const maxGroups = currentKey === 'starter' ? 2 : -1;
  const maxUploadMb = currentKey === 'turbo' ? 2048 : currentKey === 'pro' ? 1024 : 250;

  const allowanceCards = [
    {
      label: 'Published products',
      value: maxProducts < 0 ? `${usage.products} / Unlimited` : `${usage.products} / ${maxProducts}`,
      pct: maxProducts < 0 ? Math.min(100, Math.max(12, usage.products * 8)) : Math.min(100, (usage.products / maxProducts) * 100),
    },
    {
      label: 'Max upload per file',
      value: maxUploadMb >= 1024 ? `${(maxUploadMb / 1024).toFixed(0)} GB` : `${maxUploadMb} MB`,
      pct: currentKey === 'turbo' ? 100 : currentKey === 'pro' ? 65 : 28,
    },
    {
      label: 'Product groups & bundles',
      value: maxGroups < 0 ? `${usage.groups} / Unlimited` : `${usage.groups} / ${maxGroups}`,
      pct: maxGroups < 0 ? Math.min(100, Math.max(12, usage.groups * 15)) : Math.min(100, (usage.groups / maxGroups) * 100),
    },
    {
      label: 'Featured spotlight slots',
      value: maxFeatured < 0 ? `${usage.featured} / Unlimited` : `${usage.featured} / ${maxFeatured}`,
      pct: maxFeatured < 0 ? Math.min(100, Math.max(12, usage.featured * 15)) : Math.min(100, (usage.featured / maxFeatured) * 100),
    },
    {
      label: 'Sales landing pages',
      value: currentKey === 'starter' ? `${usage.salesPages} / 1` : `${usage.salesPages} / Unlimited`,
      pct: currentKey === 'starter' ? Math.min(100, usage.salesPages * 100) : Math.min(100, Math.max(15, usage.salesPages * 15)),
    },
    {
      label: 'Custom Domain & Priority Payouts',
      value: currentKey === 'starter' ? 'Starter' : 'Unlocked',
      sub: currentKey === 'starter' ? 'Unlocked with ZivanaHub Pro' : 'Active on your workspace',
      badge: true,
    },
  ];

  const isOnTarget = currentKey === targetPlan.key;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header + Billing Cycle Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Plan &amp; Billing</h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Manage your Paystack recurring subscription, fee tier, and workspace allowances.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA] self-start">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#16191D] shadow-xs'
                : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            Monthly · {formatMoney(targetPlan.monthlyNgn, 'NGN')}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annually')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              billingCycle === 'annually'
                ? 'bg-white text-[#16191D] shadow-xs'
                : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            Yearly · Save 20%
          </button>
        </div>
      </div>

      {/* Main 2-Column Plan Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Current Plan & Usage Allowances */}
        <div className="lg:col-span-7 zivana-card p-6 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#64686F]">Current workspace plan</p>
            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#16191D]">
                {loading ? 'Loading...' : `ZivanaHub ${currentName}`}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#4B4F56]">
                {currentFee}% sales fee · {currentSupportFee}% fan support
              </span>
            </div>
            <p className="text-xs text-[#64686F] mt-1.5 leading-relaxed">
              {currentKey === 'starter'
                ? 'Free forever with starter allowances. Upgrade anytime to lower transaction fees and unlock hosted courses, communities, and pixels.'
                : planData?.planExpiresAt
                  ? `Active subscription — renews on ${new Date(planData.planExpiresAt).toLocaleDateString()}.`
                  : 'Active creator workspace plan synced with your ZivanaHub account.'}
            </p>
          </div>

          <div className="pt-4 border-t border-[#F0EDE5]">
            <div className="flex items-center justify-between mb-3.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#64686F]">
                Workspace Usage &amp; Allowances
              </p>
              <span className="text-[11px] font-medium text-[#8C9098]">
                {currentName} quotas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {allowanceCards.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#16191D]">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          currentKey === 'starter'
                            ? 'bg-white border border-[#E5E2D9] text-[#64686F]'
                            : 'bg-[#E7F5EE] text-[#147A52]'
                        }`}
                      >
                        {item.value}
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono font-semibold text-[#4B4F56]">
                        {item.value}
                      </span>
                    )}
                  </div>

                  {item.badge ? (
                    <p className="text-[11px] text-[#8C9098]">{item.sub}</p>
                  ) : (
                    <div className="h-1.5 w-full rounded-full bg-[#E8E5DC] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#001F3F] transition-all"
                        style={{ width: `${Math.max(8, item.pct || 8)}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Highlighted Upgrade Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white border-2 border-[#001F3F] p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold">
              <Crown className="h-3.5 w-3.5" />
              ZivanaHub {targetPlan.name}
            </span>

            {paidPlans.length > 1 && (
              <div className="inline-flex rounded-full bg-[#F2F0EA] p-0.5 border border-[#E5E2D9]">
                {paidPlans.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setSelectedUpgradeKey(p.key)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      targetPlan.key === p.key
                        ? 'bg-[#001F3F] text-white'
                        : 'text-[#64686F] hover:text-[#16191D]'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-[#16191D]">
              {targetPlan.key === 'turbo'
                ? 'Scale with lowest fees & white-label power'
                : 'Keep more of every sale & unlock pro tools'}
            </h3>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-[#001F3F]">
                {formatMoney(monthlyEquivalentNgn, 'NGN')}
              </span>
              <span className="text-xs text-[#64686F]">
                {billingCycle === 'annually'
                  ? `/mo · billed ${formatMoney(displayPriceNgn, 'NGN')} yearly`
                  : 'per month · billed in NGN'}
              </span>
            </div>
          </div>

          <ul className="space-y-2.5 pt-2 border-t border-[#F0EDE5]">
            <li className="flex items-start gap-2.5 text-xs text-[#4B4F56]">
              <CheckCircle2 className="h-4 w-4 text-[#147A52] shrink-0 mt-0.5" />
              <span>
                Only <strong>{targetPlan.salesFeePercent ?? 4}%</strong> sales fee &amp;{' '}
                <strong>{targetPlan.fanSupportFeePercent ?? 5}%</strong> fan support fee
              </span>
            </li>
            <li className="flex items-start gap-2.5 text-xs text-[#4B4F56]">
              <CheckCircle2 className="h-4 w-4 text-[#147A52] shrink-0 mt-0.5" />
              <span>
                {targetPlan.maxProducts < 0
                  ? 'Unlimited published products & collections'
                  : `Up to ${targetPlan.maxProducts} published products`}
              </span>
            </li>
            {(targetPlan.features || []).slice(0, 5).map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-xs text-[#4B4F56]">
                <CheckCircle2 className="h-4 w-4 text-[#147A52] shrink-0 mt-0.5" />
                <span>{FEATURE_LABELS[feat] || feat.replace(/_/g, ' ')}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleUpgrade}
              disabled={upgrading || isOnTarget}
              className={`w-full h-11 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                isOnTarget
                  ? 'bg-[#E7F5EE] text-[#147A52] cursor-default'
                  : 'bg-[#001F3F] hover:bg-[#00152B] text-white shadow-sm'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {isOnTarget
                ? `Current Active Plan (${targetPlan.name})`
                : upgrading
                  ? 'Opening Paystack Checkout...'
                  : `Upgrade to ${targetPlan.name} (${formatMoney(displayPriceNgn, 'NGN')})`}
              {!isOnTarget && !upgrading && <ArrowRight className="h-4 w-4" />}
            </button>

            <p className="text-[11px] text-center text-[#8C9098] flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#147A52]" />
              Secured subscription via Paystack · Cancel anytime
            </p>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="zivana-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center shrink-0">
            <Receipt className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-[15px] font-bold text-[#16191D]">Billing History</h2>
            <p className="text-xs text-[#64686F]">
              Paystack subscription charges and workspace renewal invoices.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-8 px-4 text-center">
          {currentKey === 'starter' ? (
            <>
              <p className="text-sm font-semibold text-[#16191D]">No subscription invoices yet</p>
              <p className="text-xs text-[#64686F] mt-1">
                You are currently on the free ZivanaHub Starter plan. Invoices appear here automatically after upgrading.
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 max-w-2xl mx-auto text-left">
              <div>
                <p className="text-sm font-bold text-[#16191D]">ZivanaHub {currentName} Subscription</p>
                <p className="text-xs text-[#64686F] mt-0.5">
                  {planData?.planExpiresAt
                    ? `Active until ${new Date(planData.planExpiresAt).toLocaleDateString()}`
                    : 'Active workspace plan'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#001F3F]">
                  {formatMoney(planData?.monthlyNgn || 0, 'NGN')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E7F5EE] text-[#147A52] text-[11px] font-semibold">
                  Active
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
