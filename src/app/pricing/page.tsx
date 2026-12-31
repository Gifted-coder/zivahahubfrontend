'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Info } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  MarketingFooter,
  MarketingNavbar,
  PayoutsCalculator,
} from '@/components/MarketingChrome';

type BillingCycle = 'monthly' | 'quarterly' | 'biannually' | 'annually';

const PLAN_CURRENCIES = [
  { code: 'NGN', flag: '🇳🇬', symbol: '₦', label: 'Nigerian Naira (NGN)', rate: 1 },
  { code: 'GHS', flag: '🇬🇭', symbol: 'GH₵', label: 'Ghana Cedis (GHS)', rate: 0.0095 },
  { code: 'KES', flag: '🇰🇪', symbol: 'KSh ', label: 'Kenyan Shilling (KES)', rate: 0.082 },
  { code: 'USD', flag: '🇺🇸', symbol: '$', label: 'US Dollars (USD)', rate: 0.00065 },
  { code: 'GBP', flag: '🇬🇧', symbol: '£', label: 'British Pounds (GBP)', rate: 0.00051 },
  { code: 'XAF', flag: '🇨🇲', symbol: 'FCFA ', label: 'Central African CFA franc (XAF)', rate: 0.39 },
  { code: 'XOF', flag: '🇨🇮', symbol: 'CFA ', label: 'West African CFA franc (XOF)', rate: 0.39 },
  { code: 'SLE', flag: '🇸🇱', symbol: 'SLE ', label: 'Sierra Leonean Leone (SLE)', rate: 0.014 },
];

const CYCLE_META: Record<
  BillingCycle,
  { label: string; months: number; discount: number; suffix: string }
> = {
  monthly: { label: 'Monthly', months: 1, discount: 1, suffix: 'per month' },
  quarterly: { label: 'Quarterly', months: 3, discount: 0.92, suffix: 'every 3 months' },
  biannually: { label: 'Biannually', months: 6, discount: 0.86, suffix: 'every 6 months' },
  annually: { label: 'Annually', months: 12, discount: 0.8, suffix: 'per year' },
};

const FEE_RATES: Record<string, { flag: string; rate: string; note: string }> = {
  NGN: { flag: '🇳🇬', rate: '4% + NGN 50', note: 'Local cards, Bank Transfer, USSD & Paystack' },
  USD: { flag: '🇺🇸', rate: '5% + $0.50', note: 'Global Visa, Mastercard, Amex & Stripe' },
  GBP: { flag: '🇬🇧', rate: '5% + £0.40', note: 'UK & international cards via Stripe' },
  GHS: { flag: '🇬🇭', rate: '4.5% + GHS 1', note: 'MTN MoMo, Vodafone Cash & Ghana cards' },
  KES: { flag: '🇰🇪', rate: '4.5% + KES 20', note: 'M-Pesa & Kenyan debit/credit cards' },
  ZAR: { flag: '🇿🇦', rate: '4.5% + ZAR 3', note: 'Instant EFT & South African cards' },
  TZS: { flag: '🇹🇿', rate: '5% + TZS 500', note: 'Mobile money & local cards' },
  UGX: { flag: '🇺🇬', rate: '5% + UGX 750', note: 'MTN, Airtel Money & cards' },
  RWF: { flag: '🇷🇼', rate: '5% + RWF 250', note: 'Mobile money & cards' },
  XAF: { flag: '🇨🇲', rate: '5% + XAF 150', note: 'MTN MoMo, Orange Money & cards' },
  XOF: { flag: '🇨🇮', rate: '5% + XOF 150', note: 'Wave, Orange Money & cards' },
  ZMW: { flag: '🇿🇲', rate: '5% + ZMW 5', note: 'Mobile money & cards' },
  SLE: { flag: '🇸🇱', rate: '5% + SLE 5', note: 'Mobile money & cards' },
};

export default function PricingPage() {
  const [currencyCode, setCurrencyCode] = useState('NGN');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [feeCurrency, setFeeCurrency] = useState('NGN');
  const [planPrices, setPlanPrices] = useState({ pro: 12000, turbo: 23000, starterMax: 40 });

  useEffect(() => {
    apiFetch<{ items: { key: string; monthlyNgn: number; maxProducts: number }[] }>('/plans')
      .then((res) => {
        const starter = res.items?.find((p) => p.key === 'starter');
        const pro = res.items?.find((p) => p.key === 'pro');
        const turbo = res.items?.find((p) => p.key === 'turbo');
        setPlanPrices({
          pro: pro?.monthlyNgn ?? 12000,
          turbo: turbo?.monthlyNgn ?? 23000,
          starterMax: starter?.maxProducts ?? 40,
        });
      })
      .catch(() => {});
  }, []);

  const cur = PLAN_CURRENCIES.find((c) => c.code === currencyCode) || PLAN_CURRENCIES[0];
  const cycleInfo = CYCLE_META[cycle];

  const formatPlanPrice = (monthlyNgn: number) => {
    if (monthlyNgn === 0) return 'Free';
    const raw = monthlyNgn * cycleInfo.months * cycleInfo.discount * cur.rate;
    const rounded =
      cur.code === 'USD' || cur.code === 'GBP'
        ? Math.max(1, Math.round(raw))
        : Math.round(raw / 100) * 100;
    return `${cur.symbol}${rounded.toLocaleString()}`;
  };

  const activeFee = FEE_RATES[feeCurrency] || FEE_RATES.NGN;

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar active="pricing" />

      {/* ── Editorial Pricing Hero + Controls ───────────────────────────── */}
      <section className="ed-sec" style={{ paddingBottom: 40 }}>
        <div className="ed-wrap text-center max-w-3xl mx-auto">
          <div className="ed-badge-pill mx-auto">
            <span className="ed-badge-tag">Creator Pricing</span>
            <span>Start free forever &middot; Upgrade only as you scale</span>
          </div>

          <h1
            className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.06] mb-4"
            style={{ fontSize: 'clamp(36px, 4.6vw, 54px)' }}
          >
            Pick the right plan for <span className="ed-hero-accent">your studio.</span>
          </h1>

          <p className="text-[15.5px] text-[#525D73] leading-relaxed max-w-2xl mx-auto">
            Start completely free forever. Only pay a small transaction fee when you make a sale, or
            upgrade for hosted video courses, drip schedules, and automated Telegram communities.
          </p>

          {/* Currency + Billing Cycle Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <select
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
              className="h-11 px-4 rounded-xl bg-white border border-[#E2D9C6] text-xs font-bold text-[#141D38] shadow-2xs cursor-pointer focus:outline-none focus:border-[#001F3F]"
            >
              {PLAN_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.label}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EFE6] border border-[#E2D9C6]">
              {(['monthly', 'quarterly', 'biannually', 'annually'] as BillingCycle[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCycle(key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cycle === key
                      ? 'bg-[#001F3F] text-white shadow-xs'
                      : 'text-[#525D73] hover:text-[#141D38]'
                  }`}
                >
                  {CYCLE_META[key].label}
                  {key === 'annually' && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#F5B82E] text-[#141D38] text-[9.5px] font-extrabold">
                      -20%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3 Craft Editorial Plan Cards ────────────────────────────────── */}
      <section className="pb-20">
        <div className="ed-wrap grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* STARTER */}
          <div className="rounded-3xl bg-white border border-[#E6DEC8] p-7 flex flex-col justify-between shadow-sm">
            <div className="space-y-5">
              <div>
                <h2 className="ed-serif text-xl font-extrabold text-[#141D38]">Starter</h2>
                <p className="text-xs text-[#525D73] mt-2 leading-relaxed">
                  <strong>Free forever.</strong> Launch your storefront, upload digital files,
                  accept Fan Support, and start getting paid immediately.
                </p>
              </div>
              <div>
                <p className="text-4xl font-extrabold text-[#141D38] font-mono">Free</p>
                <p className="text-xs text-[#64748B] mt-1">Zero monthly fees</p>
              </div>
              <ul className="space-y-2.5 text-xs text-[#3F4A63] pt-2">
                {[
                  'Up to 40 digital products',
                  'Custom storefront (zivanahub.com/yourname)',
                  '4 studio themes + Hero & Logo uploads',
                  'Paystack NUBAN auto-split payouts',
                  'Fan Support & Event QR passes',
                  'Discount coupons & checkout order bumps',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/signup?plan=starter"
              className="mt-8 block text-center py-3 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-xs font-extrabold transition"
            >
              Get started free &rarr;
            </Link>
          </div>

          {/* PRO (HIGHLIGHTED DEEP NAVY) */}
          <div className="rounded-3xl bg-[#001F3F] text-white border-2 border-[#001F3F] p-7 flex flex-col justify-between shadow-xl">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="ed-serif text-xl font-extrabold text-white">Pro Studio</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5B82E] text-[#141D38] text-[10.5px] font-extrabold">
                    Most Popular
                  </span>
                </div>
                <p className="text-xs text-white/75 mt-2 leading-relaxed">
                  <strong>Host courses, drip lessons &amp; automate sales</strong> directly on
                  ZivanaHub with abandoned-cart recovery, pixels, and CRM sync.
                </p>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-extrabold text-white font-mono">
                  {formatPlanPrice(planPrices.pro)}
                </p>
                <span className="text-xs text-white/70">{cycleInfo.suffix}</span>
              </div>
              <ul className="space-y-2.5 text-xs text-white/90 pt-2">
                {[
                  'Everything in Starter Plan',
                  'Unlimited products & Bunny CDN hosting',
                  'Hosted course player + drip schedules',
                  'Automated E-Certificates on completion',
                  '15-min Abandoned Cart Recovery cron',
                  'Meta Pixel, GA4, Kit & Mailchimp sync',
                  'Built-in Affiliate Network management',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#5EEAD4] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/signup?plan=pro"
              className="mt-8 block text-center py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-white text-xs font-extrabold transition shadow-md"
            >
              Start Pro Studio &rarr;
            </Link>
          </div>

          {/* TURBO */}
          <div className="rounded-3xl bg-white border border-[#E6DEC8] p-7 flex flex-col justify-between shadow-sm">
            <div className="space-y-5">
              <div>
                <h2 className="ed-serif text-xl font-extrabold text-[#141D38]">Turbo</h2>
                <p className="text-xs text-[#525D73] mt-2 leading-relaxed">
                  Supercharge your creator business with <strong>recurring memberships</strong>,
                  Telegram auto-kick bots, custom domains, and global Stripe routing.
                </p>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-extrabold text-[#141D38] font-mono">
                  {formatPlanPrice(planPrices.turbo)}
                </p>
                <span className="text-xs text-[#64748B]">{cycleInfo.suffix}</span>
              </div>
              <ul className="space-y-2.5 text-xs text-[#3F4A63] pt-2">
                {[
                  'Everything in Pro Studio',
                  'Recurring Monthly & Yearly subscriptions',
                  'Telegram Bot auto-invite & auto-remove',
                  'Multi-currency Stripe & Flutterwave routing',
                  'Custom root domain mapping',
                  'Priority dispute evidence & dedicated support',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/signup?plan=turbo"
              className="mt-8 block text-center py-3 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-xs font-extrabold transition"
            >
              Get started with Turbo &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ── Interactive Transaction Fees Section ────────────────────────── */}
      <section className="ed-sec" style={{ borderTop: '1px solid #E8E1D2' }}>
        <div className="ed-wrap max-w-4xl mx-auto text-center space-y-6">
          <div>
            <span className="ed-kicker">TRANSPARENT RATES</span>
            <h2 className="ed-h2">
              About our <em className="teal">transaction fees.</em>
            </h2>
            <p className="mt-3 text-sm text-[#525D73] max-w-2xl mx-auto">
              Regardless of your plan, you only pay a small transaction fee when you make a
              successful sale. Click any currency below to view the exact rate.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-[#F3EFE6] border border-[#E6DEC8]">
            {Object.entries(FEE_RATES).map(([code, info]) => (
              <button
                key={code}
                type="button"
                onClick={() => setFeeCurrency(code)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  feeCurrency === code
                    ? 'bg-[#001F3F] text-white shadow-sm'
                    : 'bg-white text-[#475569] hover:text-[#141D38] border border-[#E6DEC8]'
                }`}
              >
                <span>{info.flag}</span> {code}
              </button>
            ))}
          </div>

          <div className="max-w-sm mx-auto rounded-2xl bg-white border border-[#E6DEC8] shadow-sm p-6 space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E768A]">
              Standard rate ({feeCurrency})
            </p>
            <p className="text-3xl font-extrabold text-[#141D38] font-mono">{activeFee.rate}</p>
            <p className="text-xs text-[#525D73]">{activeFee.note}</p>
          </div>

          <div className="max-w-2xl mx-auto rounded-2xl bg-[#E6F8F5] border border-[#BDECE4] px-5 py-3.5 flex items-center justify-center gap-2.5 text-xs text-[#0F766E] font-semibold">
            <Info className="h-4 w-4 text-[#0D9488] shrink-0" />
            You can also pass transaction fees to buyers at checkout so you receive 100% of your
            product price.
          </div>

          <div className="pt-2">
            <Link href="/signup" className="ed-btn-ink lg">
              Start Selling with ZivanaHub <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Shared Craft Payouts Calculator */}
      <PayoutsCalculator />

      <MarketingFooter />
    </div>
  );
}
