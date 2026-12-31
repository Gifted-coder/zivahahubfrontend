'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  CreditCard,
  Layers,
  Package,
  PlayCircle,
  Ticket,
} from 'lucide-react';
import {
  MarketingFooter,
  MarketingNavbar,
  PayoutsCalculator,
} from '@/components/MarketingChrome';

const STEPS = [
  {
    num: '01',
    accent: '#0D9488',
    title: 'Sign up and set up your payouts',
    desc: 'Create your ZivanaHub account in minutes, verify your NUBAN bank account automatically via Paystack, and choose your preferred selling currencies.',
  },
  {
    num: '02',
    accent: '#D97736',
    title: 'Create and upload your products',
    desc: 'Upload your ebooks, courses, templates, event tickets, or 1:1 coaching slots. Pick from 4 studio themes and customize your hero banner, logo, and pricing.',
  },
  {
    num: '03',
    accent: '#001F3F',
    title: 'Share your link and start selling',
    desc: 'Share your custom link (zivanahub.com/yourname) anywhere you have an audience. After every purchase, ZivanaHub delivers the product and settles your payout automatically.',
  },
];

const PRODUCT_TYPES = [
  {
    icon: Layers,
    tint: '#E6F8F5',
    color: '#0D9488',
    title: 'Digital Products',
    desc: 'Sell ebooks, UI kits, Notion templates, audio packs, bundles, and downloadable files with instant encrypted delivery.',
  },
  {
    icon: BookOpen,
    tint: '#FEF3C7',
    color: '#B45309',
    title: 'Ebooks & Guides',
    desc: 'Upload PDF or EPUB files to fast CDN storage and deliver verified download links immediately after checkout.',
  },
  {
    icon: PlayCircle,
    tint: '#E0E7FF',
    color: '#3730A3',
    title: 'Courses & Memberships',
    desc: 'Host structured video courses with drip schedules, progress tracking, verified E-Certificates, and recurring Telegram communities.',
  },
  {
    icon: Ticket,
    tint: '#FFE4E6',
    color: '#BE123C',
    title: 'Event Tickets & Training',
    desc: 'Issue unique scannable QR passes for workshops, webinars, and live events with a built-in door check-in scanner.',
  },
  {
    icon: CalendarCheck,
    tint: '#DCFCE7',
    color: '#166534',
    title: '1:1 Bookings & Services',
    desc: 'Monetize coaching, audits, and consulting calls with an interactive calendar slot picker right inside checkout.',
  },
  {
    icon: Package,
    tint: '#FFEDD5',
    color: '#C2410C',
    title: 'Bundles & Fan Support',
    desc: 'Boost average order value with discounted bundles, 1-click checkout order bumps, and direct Fan Support from your audience.',
  },
];

const GATEWAYS = [
  'Paystack',
  'Stripe',
  'Flutterwave',
  'M-Pesa',
  'MTN MoMo',
  'Airtel Money',
  'Visa & Mastercard',
  'Verve Cards',
  'Bank Transfer',
  'Apple Pay',
];

export default function HowItWorksPage() {
  return (
    <div className="ed flex flex-col">
      <MarketingNavbar active="how-it-works" />

      {/* ── Editorial Craft Hero + Taped Polaroid Preview ───────────────── */}
      <section className="ed-hero">
        <div className="ed-wrap ed-hero-grid">
          <div>
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Launch in 5 Mins</span>
              <span>Zero code &middot; Zero setup fees &middot; Instant payouts</span>
            </div>

            <h1>
              Go from idea to first payout{' '}
              <span className="ed-hero-accent">in 5 minutes.</span>
            </h1>

            <p className="ed-hero-sub">
              No plugins to configure, no chasing bank-transfer screenshots, and no manual Google
              Drive links. Upload your product once and let <b>ZivanaHub</b> handle checkout,
              delivery, and T+1 settlements.
            </p>

            <div className="ed-hero-ctas">
              <Link href="/signup" className="ed-btn-ink lg">
                Start Selling Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/kemi" className="ed-btn-paper">
                Explore Live Demo Store
              </Link>
            </div>
          </div>

          {/* Right Taped Polaroid Live Sale Preview */}
          <div className="ed-polaroid-wrap">
            <div className="ed-polaroid">
              <div className="ed-tape" />
              <div className="ed-seal overflow-hidden p-0">
                <img
                  src="/images/zivanahub-icon.png"
                  alt="ZivanaHub Seal"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="rounded-xl bg-[#001F3F] text-white p-5 border border-[#0B335C] space-y-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#5EEAD4]">zivanahub.com/yourname</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5B82E] text-[#141D38] font-extrabold">
                    Live in 5 mins
                  </span>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-4">
                  <p className="text-[11px] text-white/70 font-semibold">
                    Instant Sale Notification
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">Creator Launch Playbook</p>
                      <p className="text-[11px] text-white/70">
                        Paid via Paystack &middot; Instant Delivery
                      </p>
                    </div>
                    <span className="text-xl font-extrabold font-mono text-[#5EEAD4]">
                      +₦25,000
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[10.5px] text-white/70">Automated Split</p>
                    <p className="font-extrabold font-mono text-sm mt-0.5">95% to Bank</p>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[10.5px] text-white/70">Fulfilment</p>
                    <p className="font-extrabold font-mono text-sm mt-0.5">0s Auto Email</p>
                  </div>
                </div>
              </div>

              <div className="ed-polaroid-cap">
                <span className="ed-hand">live before your coffee cools</span>
                <span className="ed-polaroid-pill">T+1 SETTLED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 01 · 3-Step Dark Editorial Walkthrough ──────────────────────── */}
      <section className="py-20 bg-[#0B1628] text-white">
        <div className="ed-wrap">
          <div className="max-w-2xl mb-12">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#5EEAD4] mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
              01 &middot; THREE SIMPLE STEPS
            </span>
            <h2 className="ed-serif text-3xl sm:text-5xl font-extrabold text-white leading-[1.08] tracking-[-0.025em]">
              Everything wired together <span className="italic text-[#F5C542]">out of the box.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white/[0.05] border border-white/12 p-6 space-y-3"
              >
                <span
                  className="inline-flex h-10 w-10 rounded-xl text-white font-mono font-extrabold text-sm items-center justify-center"
                  style={{ background: step.accent }}
                >
                  {step.num}
                </span>
                <h3 className="ed-serif text-xl font-extrabold text-white leading-snug">
                  {step.title}
                </h3>
                <p className="text-[13.5px] text-slate-300 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 02 · Sell Any Format (Warm Paper) ───────────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">02 &middot; EVERY FORMAT COVERED</span>
              <h2 className="ed-h2">
                Sell any product, <em>service or subscription.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              From ₦5,000 ebooks to high-ticket cohorts, 1:1 bookings, and recurring Telegram
              communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRODUCT_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-[#E6DEC8] p-6 space-y-3 shadow-2xs hover:border-[#0D9488] transition"
                >
                  <span
                    className="h-11 w-11 rounded-xl flex items-center justify-center"
                    style={{ background: item.tint, color: item.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-[16px] font-extrabold text-[#141D38]">{item.title}</h3>
                  <p className="text-[13.5px] text-[#525D73] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 03 · Shared Craft Payouts Calculator (Warm Sand) ────────────── */}
      <PayoutsCalculator />

      {/* ── 04 · Gateways & Multicurrency Dark CTA Box ──────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="ed-kicker">04 &middot; BORDERLESS COMMERCE</span>
            <h2 className="ed-h2">
              Integrated with the rails <em className="teal">your buyers trust.</em>
            </h2>
            <p className="text-[15px] text-[#525D73]">
              Customers switch to NGN, USD, GBP, GHS, or KES on your storefront, pay with their
              local card or wallet, and ZivanaHub settles directly into your payout account.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
              {GATEWAYS.map((gw) => (
                <span
                  key={gw}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#E6DEC8] text-xs font-bold text-[#141D38] inline-flex items-center gap-1.5"
                >
                  <CreditCard className="h-3.5 w-3.5 text-[#0D9488]" />
                  {gw}
                </span>
              ))}
            </div>
          </div>

          <div className="ed-dark-box">
            <div>
              <span className="inline-block text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#5EEAD4] mb-3">
                READY TO LAUNCH?
              </span>
              <h2>
                Start free today, <em>get paid worldwide.</em>
              </h2>
              <p className="text-[#CBD5E1] text-[15px] leading-relaxed mb-6">
                Open your ZivanaHub storefront in under 5 minutes and keep up to 97.5% of every
                sale with automated T+1 payouts.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/signup" className="ed-btn-teal">
                  Create Free Storefront &rarr;
                </Link>
                <Link
                  href="/pricing"
                  className="ed-btn-paper"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    borderColor: 'rgba(255,255,255,0.2)',
                    color: '#fff',
                  }}
                >
                  View Plans &amp; Fees
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 space-y-3.5 text-sm">
              {[
                '1. Buyer picks NGN, USD, GBP, GHS, or KES',
                '2. Smart Paystack, Flutterwave & Stripe routing',
                '3. Instant encrypted file & bot delivery',
                '4. Direct T+1 local bank settlement',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2.5 text-slate-200 text-xs font-semibold">
                  <span className="h-5 w-5 rounded-full bg-[#14B8A6]/25 text-[#5EEAD4] flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
