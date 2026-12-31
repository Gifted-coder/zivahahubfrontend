'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Menu, Sparkles, X } from 'lucide-react';
import { getAuthToken } from '@/lib/api';

export function MarketingNavbar({
  active,
  rightSlot,
}: {
  active?: 'pricing' | 'how-it-works' | 'marketplace';
  rightSlot?: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(getAuthToken()));
  }, []);

  return (
    <header className="ed-nav">
      <div className="ed-wrap ed-nav-in">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/images/zivanahub-icon.png"
            alt="ZivanaHub"
            className="h-10 w-10 rounded-xl object-cover shadow-sm"
          />
          <div className="leading-tight">
            <span className="block text-[17px] font-extrabold tracking-tight text-[#141D38]">
              Zivana<span className="text-[#0D9488]">Hub</span>
            </span>
            <span className="block text-[9.5px] font-extrabold tracking-[0.14em] text-[#6E768A] uppercase">
              Creator Studio
            </span>
          </div>
        </Link>

        <nav className="ed-links">
          <Link
            href="/how-it-works"
            className={active === 'how-it-works' ? '!text-[#0D9488] !font-extrabold' : ''}
          >
            How it Works
          </Link>
          <Link
            href="/marketplace"
            className={`inline-flex items-center gap-1.5 ${
              active === 'marketplace' ? '!text-[#0D9488] !font-extrabold' : ''
            }`}
          >
            Marketplace
            <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold">
              New
            </span>
          </Link>
          <Link
            href="/pricing"
            className={active === 'pricing' ? '!text-[#0D9488] !font-extrabold' : ''}
          >
            Pricing
          </Link>
          <Link href="/kemi">Demo Store</Link>
        </nav>

        <div className="flex items-center gap-2">
          {rightSlot}
          {isLoggedIn ? (
            <Link href="/dashboard" className="ed-btn-ink">
              Dashboard &rarr;
            </Link>
          ) : (
            <>
              <Link href="/login" className="ed-btn-link hidden sm:inline-block">
                Sign in
              </Link>
              <Link href="/signup" className="ed-btn-ink">
                Start selling &rarr;
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden h-10 w-10 rounded-xl border border-[#DDD5C5] bg-white flex items-center justify-center text-[#141D38]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden px-5 pb-5 pt-3 space-y-2.5 bg-[#FAF8F3] border-t border-[#EAE4D7] text-sm font-semibold">
          <Link href="/how-it-works" onClick={() => setMobileOpen(false)} className="block py-1">
            How it Works
          </Link>
          <Link href="/marketplace" onClick={() => setMobileOpen(false)} className="block py-1">
            Marketplace
          </Link>
          <Link href="/pricing" onClick={() => setMobileOpen(false)} className="block py-1">
            Pricing
          </Link>
          <Link href="/kemi" onClick={() => setMobileOpen(false)} className="block py-1">
            Demo Store
          </Link>
          <div className="pt-2 flex gap-2">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="ed-btn-ink flex-1 text-center text-xs py-2.5"
              >
                Go to Dashboard &rarr;
              </Link>
            ) : (
              <>
                <Link href="/login" className="ed-btn-paper flex-1 text-center text-xs py-2.5">
                  Sign in
                </Link>
                <Link href="/signup" className="ed-btn-ink flex-1 text-center text-xs py-2.5">
                  Start selling
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const PAYOUT_COUNTRIES = [
  { name: 'Nigeria', localCurrency: 'NGN', localDays: 1, foreignDays: 3, channel: 'bank account' },
  { name: 'Ghana', localCurrency: 'GHS', localDays: 2, foreignDays: 4, channel: 'bank / MoMo wallet' },
  { name: 'Kenya', localCurrency: 'KES', localDays: 2, foreignDays: 4, channel: 'M-Pesa / bank' },
  { name: 'South Africa', localCurrency: 'ZAR', localDays: 2, foreignDays: 4, channel: 'bank account' },
  { name: 'Cameroon', localCurrency: 'XAF', localDays: 5, foreignDays: 4, channel: 'wallet' },
  { name: "Côte d'Ivoire", localCurrency: 'XOF', localDays: 4, foreignDays: 4, channel: 'wallet' },
  { name: 'Tanzania', localCurrency: 'TZS', localDays: 3, foreignDays: 4, channel: 'mobile wallet' },
  { name: 'Uganda', localCurrency: 'UGX', localDays: 3, foreignDays: 4, channel: 'mobile wallet' },
  { name: 'Rwanda', localCurrency: 'RWF', localDays: 3, foreignDays: 4, channel: 'mobile wallet' },
  { name: 'Zambia', localCurrency: 'ZMW', localDays: 3, foreignDays: 5, channel: 'wallet' },
  { name: 'Sierra Leone', localCurrency: 'SLE', localDays: 4, foreignDays: 5, channel: 'wallet' },
  { name: 'United Kingdom', localCurrency: 'GBP', localDays: 2, foreignDays: 3, channel: 'bank account' },
  { name: 'United States', localCurrency: 'USD', localDays: 2, foreignDays: 3, channel: 'bank account' },
  { name: 'Senegal', localCurrency: 'XOF', localDays: 4, foreignDays: 4, channel: 'wallet' },
];

const SALE_CURRENCIES = [
  { code: 'NGN', flag: '🇳🇬', label: 'Nigerian Naira (NGN)' },
  { code: 'USD', flag: '🇺🇸', label: 'US Dollars (USD)' },
  { code: 'GBP', flag: '🇬🇧', label: 'British Pounds (GBP)' },
  { code: 'GHS', flag: '🇬🇭', label: 'Ghana Cedis (GHS)' },
  { code: 'KES', flag: '🇰🇪', label: 'Kenyan Shilling (KES)' },
  { code: 'ZAR', flag: '🇿🇦', label: 'South African Rand (ZAR)' },
  { code: 'XAF', flag: '🇨🇲', label: 'Central African CFA franc (XAF)' },
  { code: 'XOF', flag: '🇨🇮', label: 'West African CFA franc (XOF)' },
  { code: 'TZS', flag: '🇹🇿', label: 'Tanzanian Shilling (TZS)' },
  { code: 'UGX', flag: '🇺🇬', label: 'Ugandan Shilling (UGX)' },
];

export function PayoutsCalculator() {
  const [countryName, setCountryName] = useState('Nigeria');
  const [saleCurrency, setSaleCurrency] = useState('NGN');

  const country =
    PAYOUT_COUNTRIES.find((c) => c.name === countryName) || PAYOUT_COUNTRIES[0];
  const isLocal = country.localCurrency === saleCurrency;
  const days = isLocal ? country.localDays : country.foreignDays;

  return (
    <section className="ed-sec sand">
      <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="ed-kicker">AUTOMATED SETTLEMENT</span>
          <h2 className="ed-h2">
            Payouts in <em>14+ countries.</em>
          </h2>
          <p className="text-[15px] text-[#525D73] leading-relaxed max-w-lg">
            We partner with Paystack, Stripe, and Flutterwave to settle directly to local bank
            accounts, mobile money wallets, and international accounts. Sell in any currency and get
            paid in your local currency automatically.
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-bold text-[#141D38]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#0D9488]" /> Direct NUBAN bank splits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#0D9488]" /> Zero manual invoicing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#0D9488]" /> T+1 local payouts
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl bg-white border-2 border-[#E6DEC8] shadow-lg p-6 sm:p-8 space-y-5">
            <div>
              <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                Select the country you&apos;re in
              </label>
              <select
                value={countryName}
                onChange={(e) => setCountryName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm font-semibold text-[#141D38] focus:outline-none focus:border-[#001F3F]"
              >
                {PAYOUT_COUNTRIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                When you make a sale in
              </label>
              <select
                value={saleCurrency}
                onChange={(e) => setSaleCurrency(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm font-semibold text-[#141D38] focus:outline-none focus:border-[#001F3F]"
              >
                {SALE_CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.flag} {cur.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl bg-[#001F3F] text-white p-6 text-center space-y-1">
              <p className="text-xs text-white/75">
                Settled directly to your{' '}
                <span className="text-[#F5C542] font-bold">{country.channel}</span>
              </p>
              <p className="text-4xl font-extrabold font-mono text-white">
                {days} {days === 1 ? 'day' : 'days'}
              </p>
              <p className="text-xs text-[#5EEAD4] font-semibold">after the sale</p>
            </div>

            {country.channel.includes('wallet') && (
              <p className="text-[11.5px] text-center text-[#64748B]">
                Once funds clear into your ZivanaHub wallet, you can withdraw immediately.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function MarketingFooter() {
  return (
    <footer className="ed-foot">
      <div className="ed-wrap">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/zivanahub-icon.png"
                alt="ZivanaHub"
                className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15"
              />
              <div>
                <b className="block text-white text-base">ZivanaHub</b>
                <span className="text-xs text-slate-400">
                  Creator Commerce &amp; Digital Storefront Studio
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400 leading-relaxed max-w-xs">
              Sell ebooks, video courses, paid Telegram &amp; WhatsApp communities, bookings, and
              event tickets with automated T+1 bank payouts across NGN, USD, GHS &amp; KES.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-[#5EEAD4]">
              <Sparkles className="h-3.5 w-3.5" /> Built for African &amp; Global Creators
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
              Studio
            </p>
            <Link href="/dashboard" className="block text-slate-300 hover:text-[#5EEAD4]">
              Creator Dashboard
            </Link>
            <Link href="/marketplace" className="block text-slate-300 hover:text-[#5EEAD4]">
              Marketplace
            </Link>
            <Link href="/how-it-works" className="block text-slate-300 hover:text-[#5EEAD4]">
              How it Works
            </Link>
            <Link href="/pricing" className="block text-slate-300 hover:text-[#5EEAD4]">
              Pricing
            </Link>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
              Growth &amp; Tools
            </p>
            <Link href="/connected-tools" className="block text-slate-300 hover:text-[#5EEAD4]">
              Telegram &amp; WhatsApp Bots
            </Link>
            <Link href="/payments" className="block text-slate-300 hover:text-[#5EEAD4]">
              Payouts &amp; Currencies
            </Link>
            <Link href="/kemi" className="block text-slate-300 hover:text-[#5EEAD4]">
              Live Demo Store
            </Link>
            <Link href="/roadmap" className="block text-slate-300 hover:text-[#5EEAD4]">
              Product Roadmap
            </Link>
            <Link href="/blog" className="block text-slate-300 hover:text-[#5EEAD4]">
              Creator Guides
            </Link>
            <Link href="/library" className="block text-slate-300 hover:text-[#5EEAD4]">
              My Purchases
            </Link>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
              Zivana Ecosystem
            </p>
            <a
              href="https://zivanahq.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-slate-300 hover:text-[#5EEAD4]"
            >
              Zivana HQ ↗
            </a>
            <a
              href="https://clean.zivanacare.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-slate-300 hover:text-[#5EEAD4]"
            >
              ZivanaClean ↗
            </a>
            <a
              href="https://zivanastore.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-slate-300 hover:text-[#5EEAD4]"
            >
              ZivanaStore ↗
            </a>
            <Link href="/signup" className="block text-[#F5C542] font-bold hover:underline">
              Start Selling Free &rarr;
            </Link>
          </div>
        </div>

        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            Part of the{' '}
            <a
              href="https://zivanahq.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#5EEAD4] font-bold hover:underline"
            >
              Zivana Ecosystem (zivanahq.com)
            </a>{' '}
            &middot; Built by Kingmind Technologies Ltd
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-white transition">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Contact Us
            </Link>
            <Link href="/privacy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
            <span>&copy; {new Date().getFullYear()} ZivanaHub</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
