'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Check, Download, ShieldCheck } from 'lucide-react';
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
  drip_courses: 'Automated course drip schedules & certificates',
  telegram_communities: 'Automated Telegram paid communities',
  whatsapp_communities: 'Automated WhatsApp group invites',
  bookings_1on1: '1:1 paid bookings & live calendar slots',
  event_qr_tickets: 'Event tickets & door QR check-in scanner',
  bundles_order_bumps: 'Product bundles & 1-click order bumps',
  abandoned_recovery: 'Automated abandoned checkout recovery',
  abandoned_cart: 'Automated abandoned checkout recovery',
  pixels_crm: 'Meta Pixel, GA4, Kit & Mailchimp sync',
  custom_domain: 'Custom domain & white-label branding',
  sales_pages: 'Standalone long-form sales landing pages',
  affiliate_network: 'Creator affiliate network & commission tracking',
  affiliates: 'Creator affiliate network & commission tracking',
};

const FALLBACK_PLANS: PlanConfigItem[] = [
  {
    key: 'starter',
    name: 'Starter',
    monthlyNgn: 0,
    salesFeePercent: 5,
    fanSupportFeePercent: 5,
    maxProducts: 40,
    features: ['bundles_order_bumps', 'event_qr_tickets', 'bookings_1on1'],
  },
  {
    key: 'pro',
    name: 'Pro',
    monthlyNgn: 10000,
    salesFeePercent: 4,
    fanSupportFeePercent: 5,
    maxProducts: -1,
    features: [
      'sales_pages',
      'abandoned_cart',
      'pixels_crm',
      'affiliates',
      'drip_courses',
    ],
  },
  {
    key: 'turbo',
    name: 'Turbo',
    monthlyNgn: 25000,
    salesFeePercent: 3,
    fanSupportFeePercent: 3,
    maxProducts: -1,
    features: [
      'custom_domain',
      'hosted_courses',
      'telegram_communities',
      'whatsapp_communities',
      'affiliate_network',
    ],
  },
];

const PLAN_BLURBS: Record<string, string> = {
  starter: 'Everything you need to launch your storefront and start selling digital products.',
  pro: 'Lower transaction fees, unlimited products, funnels, pixels, and automated recovery.',
  turbo: 'Our lowest fee tier with custom domains, priority payouts, and full white-label control.',
};

export default function PlanAndBillingPage() {
  const { notify } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');
  const [planData, setPlanData] = useState<MyPlanResponse | null>(null);
  const [usage, setUsage] = useState<UsageCounts>({
    products: 0,
    featured: 0,
    groups: 0,
    salesPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [upgradingKey, setUpgradingKey] = useState<string | null>(null);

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

  const plans =
    planData?.available && planData.available.length > 0 ? planData.available : FALLBACK_PLANS;
  const currentKey = (planData?.key || 'starter').toLowerCase();
  const currentName = planData?.name || 'Starter';
  const currentFee =
    planData?.salesFeePercent ?? (currentKey === 'turbo' ? 3 : currentKey === 'pro' ? 4 : 5);
  const currentSupportFee = planData?.fanSupportFeePercent ?? 5;

  const handleUpgrade = async (plan: PlanConfigItem) => {
    if (currentKey === plan.key.toLowerCase()) return;
    if (plan.monthlyNgn === 0) {
      notify('You are already on the free Starter plan.');
      return;
    }
    setUpgradingKey(plan.key);
    try {
      const res = await apiFetch<{
        mode: string;
        authorizationUrl?: string;
        planKey?: string;
      }>('/plans/upgrade', {
        method: 'POST',
        body: JSON.stringify({
          planKey: plan.key,
          cycle: billingCycle,
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      notify(`Workspace updated to ZivanaHub ${plan.name}`);
      loadBilling();
    } catch (err: any) {
      notify(err?.message || 'Could not start plan upgrade');
    } finally {
      setUpgradingKey(null);
    }
  };

  const maxProducts = planData?.maxProducts ?? (currentKey === 'starter' ? 40 : -1);
  const maxFeatured = currentKey === 'starter' ? 2 : -1;
  const maxGroups = currentKey === 'starter' ? 2 : -1;
  const maxSalesPages = currentKey === 'starter' ? 1 : -1;
  const maxUploadMb = currentKey === 'turbo' ? 2048 : currentKey === 'pro' ? 1024 : 250;

  const quotaRows = [
    {
      label: 'Published products',
      used: usage.products,
      limit: maxProducts,
      display: maxProducts < 0 ? `${usage.products} / Unlimited` : `${usage.products} / ${maxProducts}`,
      pct: maxProducts < 0 ? 15 : Math.min(100, (usage.products / maxProducts) * 100),
      over: maxProducts > 0 && usage.products > maxProducts,
    },
    {
      label: 'Product groups & bundles',
      used: usage.groups,
      limit: maxGroups,
      display: maxGroups < 0 ? `${usage.groups} / Unlimited` : `${usage.groups} / ${maxGroups}`,
      pct: maxGroups < 0 ? 15 : Math.min(100, (usage.groups / maxGroups) * 100),
      over: maxGroups > 0 && usage.groups > maxGroups,
    },
    {
      label: 'Featured spotlight slots',
      used: usage.featured,
      limit: maxFeatured,
      display: maxFeatured < 0 ? `${usage.featured} / Unlimited` : `${usage.featured} / ${maxFeatured}`,
      pct: maxFeatured < 0 ? 15 : Math.min(100, (usage.featured / maxFeatured) * 100),
      over: maxFeatured > 0 && usage.featured > maxFeatured,
    },
    {
      label: 'Standalone sales pages',
      used: usage.salesPages,
      limit: maxSalesPages,
      display:
        maxSalesPages < 0 ? `${usage.salesPages} / Unlimited` : `${usage.salesPages} / ${maxSalesPages}`,
      pct: maxSalesPages < 0 ? 10 : Math.min(100, (usage.salesPages / maxSalesPages) * 100),
      over: maxSalesPages > 0 && usage.salesPages > maxSalesPages,
    },
    {
      label: 'Max upload size per file',
      used: maxUploadMb,
      limit: 2048,
      display: maxUploadMb >= 1024 ? `${(maxUploadMb / 1024).toFixed(0)} GB` : `${maxUploadMb} MB`,
      pct: currentKey === 'turbo' ? 100 : currentKey === 'pro' ? 50 : 18,
      over: false,
    },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Plan &amp; <span className="ed-dash-accent">Billing.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-1">
            Manage your subscription, transaction fee tier, and Paystack billing invoices.
          </p>
        </div>

        {/* Clean Segmented Cycle Toggle */}
        <div className="inline-flex items-center rounded-lg bg-[#F2F0EA] p-1 border border-[#E5E2D9] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#16191D] shadow-xs'
                : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annually')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
              billingCycle === 'annually'
                ? 'bg-white text-[#16191D] shadow-xs'
                : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            Yearly
            <span className="text-[10px] font-bold text-[#0D9488]">-20%</span>
          </button>
        </div>
      </div>

      {/* Flat Subscription Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFECE4]">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Current Plan
          </p>
          <p className="text-lg font-bold text-[#16191D] mt-1">
            {loading ? 'Loading...' : `ZivanaHub ${currentName}`}
          </p>
          <p className="text-xs text-[#64686F] mt-0.5">
            {currentKey === 'starter'
              ? 'Free forever'
              : planData?.planExpiresAt
                ? `Renews ${new Date(planData.planExpiresAt).toLocaleDateString()}`
                : 'Active workspace'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Sales Fee
          </p>
          <p className="text-lg font-bold font-mono text-[#16191D] mt-1">{currentFee}%</p>
          <p className="text-xs text-[#64686F] mt-0.5">Per paid digital order</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Fan Support Fee
          </p>
          <p className="text-lg font-bold font-mono text-[#16191D] mt-1">{currentSupportFee}%</p>
          <p className="text-xs text-[#64686F] mt-0.5">Direct tips &amp; Show Love</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Billing Method
          </p>
          <p className="text-lg font-bold text-[#16191D] mt-1">Paystack</p>
          <p className="text-xs text-[#64686F] mt-0.5 inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" /> Cancel anytime
          </p>
        </div>
      </div>

      {/* 3-Column Clean Plan Comparison */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#16191D]">Available plans</h2>
          <p className="text-xs text-[#8C9098]">
            {billingCycle === 'annually' ? 'Billed annually in NGN (20% off)' : 'Billed monthly in NGN'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const key = plan.key.toLowerCase();
            const isCurrent = currentKey === key;
            const isRecommended = key === 'pro';
            const totalPrice =
              billingCycle === 'annually'
                ? Math.round(plan.monthlyNgn * 12 * 0.8)
                : plan.monthlyNgn;
            const monthlyDisplay =
              billingCycle === 'annually' && plan.monthlyNgn > 0
                ? Math.round(totalPrice / 12)
                : plan.monthlyNgn;

            return (
              <div
                key={plan.key}
                className={`rounded-2xl bg-white p-6 flex flex-col justify-between gap-6 border transition ${
                  isRecommended
                    ? 'border-[#0B1628] ring-1 ring-[#0B1628]'
                    : 'border-[#E7E4DA]'
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#16191D]">{plan.name}</h3>
                    {isCurrent ? (
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F2F0EA] text-[#4B4F56] text-[11px] font-semibold">
                        Current plan
                      </span>
                    ) : isRecommended ? (
                      <span className="px-2.5 py-0.5 rounded-md bg-[#0B1628] text-white text-[11px] font-semibold">
                        Recommended
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-bold font-mono tracking-tight text-[#16191D]">
                        {plan.monthlyNgn === 0 ? '₦0' : formatMoney(monthlyDisplay, 'NGN')}
                      </span>
                      <span className="text-xs text-[#8C9098]">
                        {plan.monthlyNgn === 0 ? '/ forever' : '/ month'}
                      </span>
                    </div>
                    {billingCycle === 'annually' && plan.monthlyNgn > 0 && (
                      <p className="text-[11px] text-[#0D9488] font-medium mt-1">
                        {formatMoney(totalPrice, 'NGN')} billed yearly
                      </p>
                    )}
                    <p className="text-xs text-[#64686F] mt-2 leading-relaxed">
                      {PLAN_BLURBS[key] || 'Full ZivanaHub creator storefront tools.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F0EDE5] space-y-2.5">
                    <div className="flex items-start gap-2.5 text-xs text-[#334155]">
                      <Check className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#16191D]">
                          {plan.salesFeePercent ?? (key === 'turbo' ? 3 : key === 'pro' ? 4 : 5)}%
                        </strong>{' '}
                        sales fee &middot;{' '}
                        <strong className="text-[#16191D]">{plan.fanSupportFeePercent ?? 5}%</strong>{' '}
                        fan support
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5 text-xs text-[#334155]">
                      <Check className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                      <span>
                        {plan.maxProducts < 0
                          ? 'Unlimited published products'
                          : `Up to ${plan.maxProducts} published products`}
                      </span>
                    </div>
                    {(plan.features || []).slice(0, 5).map((feat) => (
                      <div key={feat} className="flex items-start gap-2.5 text-xs text-[#334155]">
                        <Check className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                        <span>{FEATURE_LABELS[feat] || feat.replace(/_/g, ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpgrade(plan)}
                  disabled={isCurrent || upgradingKey === plan.key}
                  className={`w-full h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[#F5F3EE] text-[#8C9098] border border-[#E7E4DA] cursor-default'
                      : isRecommended
                        ? 'bg-[#0B1628] hover:bg-[#162642] text-white'
                        : 'bg-white hover:bg-[#FAF9F6] text-[#16191D] border border-[#D8D4C8]'
                  }`}
                >
                  {isCurrent ? (
                    'Active Plan'
                  ) : upgradingKey === plan.key ? (
                    'Opening Paystack...'
                  ) : plan.monthlyNgn === 0 ? (
                    'Included Free'
                  ) : (
                    <>
                      Upgrade to {plan.name} <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Usage Quotas + Billing History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Usage & Quotas */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#16191D]">Usage &amp; Quotas</h2>
            <span className="text-[11px] font-medium text-[#8C9098]">{currentName} limits</span>
          </div>

          <div className="divide-y divide-[#F2EFE8]">
            {quotaRows.map((row) => (
              <div key={row.label} className="px-6 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#334155]">{row.label}</span>
                  <span
                    className={`font-mono font-semibold ${
                      row.over ? 'text-[#B45309]' : 'text-[#16191D]'
                    }`}
                  >
                    {row.display}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      row.over ? 'bg-[#D97706]' : 'bg-[#0B1628]'
                    }`}
                    style={{ width: `${Math.max(4, row.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invoices Table */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#16191D]">Invoices</h2>
            <span className="text-[11px] text-[#8C9098]">Paystack receipts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0EDE5] text-[#8C9098] bg-[#FAF9F6]">
                  <th className="py-3 px-6 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-6 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {currentKey === 'starter' ? (
                  <tr>
                    <td colSpan={4} className="py-12 px-6 text-center text-xs text-[#8C9098]">
                      No paid invoices yet. Your Paystack receipts will appear here once you
                      subscribe to Pro or Turbo.
                    </td>
                  </tr>
                ) : (
                  <tr className="border-b border-[#F2EFE8]">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-[#16191D]">
                        ZivanaHub {currentName} Subscription
                      </p>
                      <p className="text-[11px] text-[#8C9098] mt-0.5">
                        {planData?.planExpiresAt
                          ? `Valid until ${new Date(planData.planExpiresAt).toLocaleDateString()}`
                          : 'Active workspace plan'}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" /> Paid
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono font-semibold text-[#16191D]">
                      {formatMoney(planData?.monthlyNgn || 0, 'NGN')}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#16191D] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
