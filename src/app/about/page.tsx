import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Check,
  Globe2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

const PILLARS = [
  {
    icon: Zap,
    tint: '#E6F8F5',
    color: '#0D9488',
    title: 'Instant Fulfilment',
    desc: 'Encrypted downloads, hosted course access, scannable QR tickets, and single-use Telegram invites fire seconds after verified checkout.',
  },
  {
    icon: Globe2,
    tint: '#FEF3C7',
    color: '#B45309',
    title: 'Borderless Payments',
    desc: 'Accept NGN, USD, GBP, GHS, and KES via Paystack and global payment rails with automated T+1 settlements straight to your bank.',
  },
  {
    icon: ShieldCheck,
    tint: '#E0E7FF',
    color: '#3730A3',
    title: 'Creator-First Trust',
    desc: 'Transparent pricing, verified payouts, lifetime Buyer Library access, and timestamped delivery logs for built-in dispute protection.',
  },
];

const ECOSYSTEM_FACTS = [
  { icon: Building2, label: 'Operated By', value: 'Kingmind Technologies Ltd' },
  { icon: MapPin, label: 'Headquarters', value: 'Port Harcourt, Nigeria' },
  { icon: Globe2, label: 'Parent Ecosystem', value: 'Zivana HQ (zivanahq.com)' },
  { icon: HeartHandshake, label: 'Creator Support', value: 'support@zivanahub.com' },
];

export default function AboutPage() {
  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Split Editorial Hero + Taped Polaroid Studio Photo ──────────── */}
      <section className="ed-hero">
        <div className="ed-wrap ed-hero-grid">
          <div>
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">About ZivanaHub</span>
              <span>Part of the Zivana Digital Ecosystem &rarr;</span>
            </div>

            <h1>
              Built for African &amp; global creators to sell{' '}
              <span className="ed-hero-accent">without friction.</span>
            </h1>

            <p className="ed-hero-sub">
              <b>ZivanaHub</b> gives designers, educators, coaches, writers, and community builders
              one clean studio to sell digital products, host courses, run paid Telegram groups,
              issue QR event passes, accept Show Love tips, and get paid automatically into their
              local bank.
            </p>

            <div className="ed-hero-ctas">
              <Link href="/signup" className="ed-btn-ink lg">
                Start Selling Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/marketplace" className="ed-btn-paper">
                Explore Marketplace
              </Link>
            </div>
          </div>

          {/* Right Taped Polaroid Studio Photo */}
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
              <div className="rounded-xl overflow-hidden border border-[#E6DEC8]">
                <img
                  src="/images/hero-creator-studio.jpg"
                  alt="Creators collaborating in the ZivanaHub studio"
                  className="w-full h-64 sm:h-72 object-cover object-center"
                />
              </div>
              <div className="ed-polaroid-cap">
                <span className="ed-hand">built in Port Harcourt &middot; for the world</span>
                <span className="ed-polaroid-pill">ZIVANA HQ</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Warm Sand Band: Core Pillars + Company Facts ────────────────── */}
      <section className="ed-sec sand">
        <div className="ed-wrap space-y-12">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">01 &middot; WHAT DRIVES US</span>
              <h2 className="ed-h2">
                Infrastructure that lets creators <em>focus on craft.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              We saw talented African creators losing hours every week to manual transfer
              screenshots, expired Google Drive links, and messy group renewals — so we built one
              reliable engine to automate it all.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white border border-[#E6DEC8] p-7 space-y-3 shadow-2xs hover:border-[#0D9488] transition"
                >
                  <span
                    className="h-11 w-11 rounded-xl flex items-center justify-center"
                    style={{ background: item.tint, color: item.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="ed-serif text-xl font-extrabold text-[#141D38]">{item.title}</h3>
                  <p className="text-xs sm:text-[13.5px] text-[#525D73] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Ecosystem Identity Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ECOSYSTEM_FACTS.map((fact) => {
              const Icon = fact.icon;
              return (
                <div
                  key={fact.label}
                  className="rounded-2xl bg-white border border-[#E6DEC8] px-5 py-4 flex items-center gap-3.5"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#FAF8F3] border border-[#E6DEC8] text-[#001F3F] flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[#6E768A]">
                      {fact.label}
                    </span>
                    <b className="block text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                      {fact.value}
                    </b>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Dark Navy Final CTA Box ─────────────────────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-dark-box">
            <div>
              <span className="inline-block text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#5EEAD4] mb-3">
                READY IN 5 MINUTES
              </span>
              <h2>
                Ready to launch <em>your studio?</em>
              </h2>
              <p className="text-[#CBD5E1] text-[15px] leading-relaxed mb-6">
                Claim your custom link (<code className="font-mono text-[#5EEAD4]">zivanahub.com/yourname</code>)
                and start selling ebooks, courses, tickets, and communities for free.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/signup" className="ed-btn-teal">
                  Start Selling Free &rarr;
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
                  View Pricing
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 space-y-3 text-xs font-semibold text-slate-200">
              {[
                '₦0 monthly fee on Starter — pay only when you sell',
                'Instant encrypted delivery & Buyer Library access',
                'Automated T+1 settlements to Nigerian & global banks',
                'Built & supported by Kingmind Technologies Ltd',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2.5">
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
